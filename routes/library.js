const express = require('express');
const supabase = require('../config/supabase');
const { authenticateToken } = require('../middleware/auth');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Screenshot capture function
async function captureAndSaveScreenshot(url) {
  const apiKey = process.env.SCREENSHOT_V2_API_KEY;
  if (!apiKey) {
    throw new Error('Screenshot API key not configured');
  }

  const encodedUrl = encodeURIComponent(url);
  const uploadDir = path.join(process.cwd(), 'uploads');
  
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const screenshotUrl = `https://api.screenshotmachine.com/?key=${apiKey}&url=${encodedUrl}&dimension=1024xfull`;

  try {
    const response = await axios.get(screenshotUrl, {
      timeout: 30000,
      responseType: 'arraybuffer',
    });

    const timestamp = Date.now();
    const filename = `screenshot_${timestamp}.png`;
    const filePath = path.join('uploads', filename);

    fs.writeFileSync(filePath, response.data);

    return {
      desktopImage: filename,
      tabletImage: filename, // Using same image for now, can be enhanced later
      mobileImage: filename  // Using same image for now, can be enhanced later
    };
  } catch (error) {
    console.error('Screenshot capture error:', error);
    throw new Error('Failed to capture screenshot');
  }
}

// Get all libraries (with optional filtering)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { ownerId, limit = 50, offset = 0 } = req.query;
    
    let query = supabase
      .from('library')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (ownerId) {
      query = query.eq('owner_id', ownerId);
    }

    const { data: libraries, error } = await query;

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      libraries,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        count: libraries.length
      }
    });

  } catch (error) {
    console.error('Get libraries error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's libraries
router.get('/user/me', authenticateToken, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const { data: libraries, error } = await supabase
      .from('library')
      .select('*')
      .eq('owner_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      libraries,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        count: libraries.length
      }
    });

  } catch (error) {
    console.error('Get user libraries error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get library by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const { data: library, error } = await supabase
      .from('library')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Library not found' });
    }

    res.json({ library });

  } catch (error) {
    console.error('Get library error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new library item with automatic screenshot capture
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      desktopImage,
      tabletImage,
      mobileImage,
      websiteUrl,
      websiteTitle,
      websiteFavicon,
      websiteDescription,
      collectionIds,
      tagIds
    } = req.body;

    // Validate required fields
    if (!websiteUrl || !websiteTitle || !websiteDescription) {
      return res.status(400).json({ error: 'Website URL, title, and description are required' });
    }

    let screenshots = {};

    // If images are provided, use them; otherwise capture screenshots
    if (desktopImage && tabletImage && mobileImage) {
      screenshots = {
        desktop_image: desktopImage,
        tablet_image: tabletImage,
        mobile_image: mobileImage
      };
    } else {
      // Capture screenshots automatically
      try {
        const capturedScreenshots = await captureAndSaveScreenshot(websiteUrl);
        screenshots = {
          desktop_image: capturedScreenshots.desktopImage,
          tablet_image: capturedScreenshots.tabletImage,
          mobile_image: capturedScreenshots.mobileImage
        };
      } catch (screenshotError) {
        return res.status(400).json({ 
          error: 'Failed to capture screenshot. Please provide image URLs manually.',
          details: screenshotError.message 
        });
      }
    }

    // Create library item
    const { data: library, error } = await supabase
      .from('library')
      .insert({
        owner_id: req.user.id,
        ...screenshots,
        website_url: websiteUrl,
        website_title: websiteTitle,
        website_favicon: websiteFavicon || '',
        website_description: websiteDescription
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Handle collections if provided
    if (collectionIds && collectionIds.length > 0) {
      const collectionArray = Array.isArray(collectionIds) ? collectionIds : collectionIds.split(',').map(id => id.trim());
      
      for (const collectionId of collectionArray) {
        await supabase
          .from('library_collections')
          .insert({
            library_id: library.id,
            collection_id: parseInt(collectionId)
          });
      }
    }

    // Handle tags if provided
    if (tagIds && tagIds.length > 0) {
      const tagArray = Array.isArray(tagIds) ? tagIds : tagIds.split(',').map(id => id.trim());
      
      for (const tagId of tagArray) {
        await supabase
          .from('library_tags')
          .insert({
            library_id: library.id,
            tag_id: parseInt(tagId)
          });
      }
    }

    res.status(201).json({
      message: 'Library item created successfully',
      library
    });

  } catch (error) {
    console.error('Create library error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Capture screenshot endpoint
router.post('/capture-screenshot', authenticateToken, async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const screenshots = await captureAndSaveScreenshot(url);

    res.json({
      message: 'Screenshot captured successfully',
      screenshots
    });

  } catch (error) {
    console.error('Capture screenshot error:', error);
    res.status(500).json({ error: 'Failed to capture screenshot' });
  }
});

// Update library item
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      desktopImage,
      tabletImage,
      mobileImage,
      websiteUrl,
      websiteTitle,
      websiteFavicon,
      websiteDescription
    } = req.body;

    // Check if library exists and user owns it
    const { data: existingLibrary, error: checkError } = await supabase
      .from('library')
      .select('owner_id')
      .eq('id', id)
      .single();

    if (checkError || !existingLibrary) {
      return res.status(404).json({ error: 'Library not found' });
    }

    if (existingLibrary.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this library item' });
    }

    const { data: library, error } = await supabase
      .from('library')
      .update({
        desktop_image: desktopImage,
        tablet_image: tabletImage,
        mobile_image: mobileImage,
        website_url: websiteUrl,
        website_title: websiteTitle,
        website_favicon: websiteFavicon,
        website_description: websiteDescription
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      message: 'Library item updated successfully',
      library
    });

  } catch (error) {
    console.error('Update library error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete library item
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if library exists and user owns it
    const { data: existingLibrary, error: checkError } = await supabase
      .from('library')
      .select('owner_id')
      .eq('id', id)
      .single();

    if (checkError || !existingLibrary) {
      return res.status(404).json({ error: 'Library not found' });
    }

    if (existingLibrary.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this library item' });
    }

    const { error } = await supabase
      .from('library')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Library item deleted successfully' });

  } catch (error) {
    console.error('Delete library error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
