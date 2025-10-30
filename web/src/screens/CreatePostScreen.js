// ============================================
// CREATE POST SCREEN
// ============================================
export function CreatePostScreen() {
  return `
    <div class="screen create-post-screen">
      <!-- Header -->
      <div class="screen-header">
        <button class="back-btn" onclick="router.back()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke-width="2"/>
          </svg>
        </button>
        <h1 class="screen-title">New Post</h1>
        <button class="primary-btn-small" onclick="handlePostSubmit()" id="postBtn">Post</button>
      </div>

      <!-- Media Preview -->
      <div class="post-media-container">
        <div class="media-upload-area" id="mediaUploadArea" onclick="document.getElementById('mediaInput').click()">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
          <p>Tap to select photo or video</p>
        </div>
        <input type="file" id="mediaInput" accept="image/*,video/*" style="display:none" onchange="handleMediaSelect(event)">
        <div id="mediaPreview" class="media-preview hidden"></div>
      </div>

      <!-- Caption -->
      <div class="post-form">
        <textarea id="captionInput" 
                  class="caption-input" 
                  placeholder="Write a caption..." 
                  maxlength="2200"></textarea>
        <div class="character-count">
          <span id="charCount">0</span>/2200
        </div>
      </div>

      <!-- Filters (for images) -->
      <div id="filtersContainer" class="filters-container hidden">
        <h3>Filters</h3>
        <div class="filters-scroll">
          ${['Normal', 'Clarendon', 'Gingham', 'Moon', 'Lark', 'Reyes', 'Juno', 'Slumber', 'Crema', 'Ludwig']
            .map(filter => `
              <button class="filter-btn" data-filter="${filter.toLowerCase()}" onclick="applyFilter('${filter.toLowerCase()}')">
                <div class="filter-preview filter-${filter.toLowerCase()}"></div>
                <span>${filter}</span>
              </button>
            `).join('')}
        </div>
      </div>

      <!-- Location -->
      <div class="post-option">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        <input type="text" id="locationInput" placeholder="Add location" class="location-input">
      </div>

      <!-- Tag People -->
      <div class="post-option" onclick="showTagPeople()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
        <span>Tag People</span>
      </div>
    </div>
  `;
}

let selectedMedia = null;
let selectedFilter = 'normal';

function handleMediaSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  selectedMedia = file;
  const reader = new FileReader();
  
  reader.onload = (e) => {
    const uploadArea = document.getElementById('mediaUploadArea');
    const preview = document.getElementById('mediaPreview');
    
    uploadArea.classList.add('hidden');
    preview.classList.remove('hidden');
    
    if (file.type.startsWith('image/')) {
      preview.innerHTML = `
        <img src="${e.target.result}" alt="Preview" class="post-preview-img" id="previewImg">
        <button class="remove-media-btn" onclick="removeMedia()">✕</button>
      `;
      document.getElementById('filtersContainer').classList.remove('hidden');
    } else {
      preview.innerHTML = `
        <video src="${e.target.result}" class="post-preview-video" controls></video>
        <button class="remove-media-btn" onclick="removeMedia()">✕</button>
      `;
    }
  };
  
  reader.readAsDataURL(file);
}

function removeMedia() {
  selectedMedia = null;
  document.getElementById('mediaUploadArea').classList.remove('hidden');
  document.getElementById('mediaPreview').classList.add('hidden');
  document.getElementById('filtersContainer').classList.add('hidden');
  document.getElementById('mediaInput').value = '';
}

function applyFilter(filterName) {
  selectedFilter = filterName;
  const img = document.getElementById('previewImg');
  if (img) {
    img.className = `post-preview-img filter-${filterName}`;
  }
  // Highlight selected filter button
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filterName);
  });
}

async function handlePostSubmit() {
  if (!selectedMedia) {
    showToast('Please select a photo or video', 'error');
    return;
  }

  const postBtn = document.getElementById('postBtn');
  postBtn.disabled = true;
  postBtn.textContent = 'Posting...';

  try {
    // Upload media to Supabase Storage
    const fileExt = selectedMedia.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `posts/${supabase.auth.user().id}/${fileName}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, selectedMedia);

    if (uploadError) throw uploadError;

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('media')
      .getPublicUrl(filePath);

    // Create post in database
    const { data: post, error: postError } = await supabase
      .from('posts')
      .insert({
        user_id: supabase.auth.user().id,
        media_url: publicUrl,
        caption: document.getElementById('captionInput').value,
        type: selectedMedia.type.startsWith('image/') ? 'photo' : 'video',
        filter: selectedFilter,
        location: document.getElementById('locationInput').value || null
      })
      .select()
      .single();

    if (postError) throw postError;

    showToast('Post created successfully!', 'success');
    router.navigate('/home');

  } catch (error) {
    console.error('Create post error:', error);
    showToast('Failed to create post', 'error');
    postBtn.disabled = false;
    postBtn.textContent = 'Post';
  }
}

// Character count
document.addEventListener('input', (e) => {
  if (e.target.id === 'captionInput') {
    document.getElementById('charCount').textContent = e.target.value.length;
  }
});
