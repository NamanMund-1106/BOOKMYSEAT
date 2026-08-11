let selectedCity = 1;
let currentMovieShows = [];

function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

function showToast(msg) {
  toast(msg);
}

function openCityDialog() {
  const dlg = document.getElementById('cityDialog');
  if (dlg) dlg.showModal();
  fetch('/api/cities/')
    .then(r => r.json())
    .then(data => {
      const box = document.getElementById('cities');
      if (!box) return;
      box.innerHTML = data.cities.map(c =>
        `<button class="city ${c.id === selectedCity ? 'selected' : ''}" onclick="setCity(${c.id}, '${c.name}')">📍 ${c.name}</button>`
      ).join('');
    })
    .catch(err => console.error(err));
}

function setCity(id, name) {
  selectedCity = id;
  const nameEl = document.getElementById('cityName');
  if (nameEl) nameEl.textContent = name;
  const dlg = document.getElementById('cityDialog');
  if (dlg) dlg.close();
  toast('Location updated to ' + name);
}

// Open detailed Movie Info Modal (Synopsis, Cast, Trailer with Thumbnail, Reviews, Certification)
function openMovieDetails(movieId) {
  fetch(`/api/movie/${movieId}/`)
    .then(r => r.json())
    .then(data => {
      if (data.error) { toast(data.error); return; }
      const m = data.movie;
      const content = document.getElementById('movieModalContent');
      if (!content) return;

      const castHtml = m.cast && m.cast.length ? `
        <div style="margin-top:16px">
          <h4 style="margin:0 0 8px;font-size:14px;color:#333">Top Cast</h4>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${m.cast.map(c => `
              <div style="background:#f2f2f5;padding:6px 12px;border-radius:4px;font-size:12px">
                <strong>${c.name}</strong> <span style="color:#666">as ${c.role}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : '';

      const reviewsHtml = m.reviews && m.reviews.length ? `
        <div style="margin-top:16px">
          <h4 style="margin:0 0 8px;font-size:14px;color:#333">User Reviews</h4>
          ${m.reviews.map(r => `
            <div style="background:#f9f9f9;border:1px solid #eee;border-radius:6px;padding:10px;margin-bottom:8px">
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:12px;margin-bottom:4px">
                <span>👤 ${r.author}</span>
                <span style="color:#f84464">★ ${r.rating}/10</span>
              </div>
              <p style="font-size:12px;color:#444;margin:0">"${r.comment}"</p>
            </div>
          `).join('')}
        </div>
      ` : '';

      const trailerThumbnail = m.trailer_thumbnail || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80';
      const trailerUrl = m.trailer_url || 'https://www.youtube.com/embed/Nt9L1XCKGnE';

      const ytPlaySvg = `
        <svg viewBox="0 0 68 48" width="56" height="40" style="display:block">
          <path d="M66.52,7.74c-0.78-2.93-2.49-5.41-5.42-6.19C55.79,.13,34,0,34,0S12.21,.13,6.9,1.55 C3.97,2.33,2.27,4.81,1.48,7.74C0.06,13.05,0,24,0,24s0.06,10.95,1.48,16.26c0.78,2.93,2.49,5.41,5.42,6.19 C12.21,47.87,34,48,34,48s21.79-0.13,27.1-1.55c2.93-0.78,4.64-3.26,5.42-6.19C67.94,34.95,68,24,68,24S67.94,13.05,66.52,7.74z" fill="#FF0000"></path>
          <path d="M 45,24 27,14 27,34" fill="#FFFFFF"></path>
        </svg>
      `;

      const trailerSectionHtml = `
        <div style="margin-top:16px">
          <h4 style="margin:0 0 8px;font-size:14px;color:#333;display:flex;align-items:center;gap:6px">
            <span style="color:#ff0000">▶</span> Official HD Trailer
          </h4>
          <div id="trailerBox-${m.id}" class="trailer-preview-box" style="background-image:url('${trailerThumbnail}')" onclick="playTrailer('${m.title.replace(/'/g, "\\'")}', '${trailerUrl}')">
            <div class="yt-play-button-overlay" title="Play YouTube Trailer">
              ${ytPlaySvg}
            </div>
            <span style="position:absolute;bottom:10px;left:12px;color:#fff;font-weight:700;font-size:12px;text-shadow:0 2px 4px rgba(0,0,0,0.8);z-index:3">
              ▶ Watch Full Trailer
            </span>
          </div>
        </div>
      `;

      content.innerHTML = `
        <div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:16px">
          <div style="width:120px;height:170px;flex-shrink:0;border-radius:8px;background:${m.gradient || 'linear-gradient(135deg, #1f2533, #f84464)'};display:grid;place-items:center;color:#fff;font-weight:800;font-size:16px;padding:12px;text-align:center">
            ${m.title}
          </div>
          <div>
            <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px">
              <span style="background:#f84464;color:#fff;padding:2px 6px;border-radius:4px;font-size:11px;font-weight:800">★ ${m.rating}</span>
              <span style="background:#e0e0e0;padding:2px 6px;border-radius:4px;font-size:11px;font-weight:700">${m.certificate || 'UA'}</span>
              <span style="font-size:12px;color:#666">${m.duration} mins</span>
            </div>
            <h2 style="font-size:22px;font-weight:800;margin:0 0 4px;color:#111">${m.title}</h2>
            <p style="color:#666;font-size:13px;margin:0 0 10px">${m.genre} · ${m.language}</p>
            <p style="font-size:13px;line-height:1.4;color:#333;margin:0 0 16px">${m.description}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="signin" style="padding:10px 20px;font-size:13px" onclick="openBooking(${m.id})">🎟️ Book Tickets</button>
              <button style="border:1px solid #ff0000;color:#ff0000;background:#fff;padding:10px 16px;border-radius:4px;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px" onclick="playTrailer('${m.title.replace(/'/g, "\\'")}', '${trailerUrl}')">
                <span>▶</span> Watch Trailer
              </button>
            </div>
          </div>
        </div>
        ${trailerSectionHtml}
        ${castHtml}
        ${reviewsHtml}
      `;

      const dlg = document.getElementById('movieModal');
      if (dlg) dlg.showModal();
    })
    .catch(err => {
      console.error(err);
      toast('Failed to load movie details');
    });
}

function getYouTubeEmbedUrl(url) {
  if (!url) return 'https://www.youtube.com/embed/tLeBDumanoc?autoplay=1&rel=0';
  let videoId = '';
  if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1].split('?')[0].split('&')[0];
  } else if (url.includes('watch?v=')) {
    videoId = url.split('watch?v=')[1].split('&')[0];
  } else if (url.includes('embed/')) {
    videoId = url.split('embed/')[1].split('?')[0].split('&')[0];
  } else {
    videoId = url;
  }
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
}

function playTrailer(title, url) {
  const dlg = document.getElementById('trailerModal');
  const titleEl = document.getElementById('trailerTitle');
  const container = document.getElementById('trailerIframeContainer');

  if (!dlg || !container) return;

  if (titleEl) {
    titleEl.innerHTML = `<span style="color:#ff0000">▶</span> <span>${title} - Official Trailer</span>`;
  }

  const embedUrl = getYouTubeEmbedUrl(url);

  container.innerHTML = `
    <iframe src="${embedUrl}" title="${title} Trailer" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
  `;

  dlg.showModal();
}

function closeTrailerModal() {
  const dlg = document.getElementById('trailerModal');
  const container = document.getElementById('trailerIframeContainer');
  if (container) container.innerHTML = '';
  if (dlg) dlg.close();
}

function playTrailerInModal(movieId, trailerUrl) {
  const box = document.getElementById(`trailerBox-${movieId}`);
  if (!box) return;
  box.innerHTML = `
    <iframe src="${trailerUrl}?autoplay=1" title="Movie Trailer" style="width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
  `;
}

function openBooking(movieId) {
  const movieDlg = document.getElementById('movieModal');
  if (movieDlg) movieDlg.close();

  fetch(`/api/movie/${movieId}/shows/?city_id=${selectedCity}`)
    .then(r => r.json())
    .then(data => {
      const content = document.getElementById('bookingContent');
      if (!content) return;

      if (!data.shows || !data.shows.length) {
        content.innerHTML = '<h3 style="font-size:20px;margin-bottom:8px">No Shows Available</h3><p style="color:#666">No upcoming showtimes for this movie in your selected city.</p>';
      } else {
        currentMovieShows = data.shows;
        
        // Group showtimes by Date
        const dates = [...new Set(data.shows.map(s => s.date))];
        const initialDate = dates[0];
        const firstShow = data.shows[0];
        const movieTitle = firstShow ? firstShow.movie?.title || 'Movie' : 'Movie';

        const dateTabsHtml = `
          <div class="date-tabs">
            ${dates.map((d, idx) => `
              <div class="date-tab ${idx === 0 ? 'selected' : ''}" onclick="renderShowsForDate('${d}', this)">
                <strong>${d}</strong>
                <span>${idx === 0 ? 'Today' : (idx === 1 ? 'Tomorrow' : 'Upcoming')}</span>
              </div>
            `).join('')}
          </div>
        `;

        content.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <div>
              <h3 style="font-size:20px;font-weight:800;margin:0 0 4px">Select Showtime</h3>
              <p style="color:#666;font-size:13px;margin:0">Available cinemas in your selected city</p>
            </div>
            <button style="border:1px solid #f84464;color:#f84464;background:#fff;padding:6px 12px;border-radius:4px;font-size:12px;font-weight:700;cursor:pointer" onclick="openMovieDetails(${movieId})">🎬 Watch Trailer</button>
          </div>
          ${dateTabsHtml}
          <div id="showtimeSlotsContainer"></div>
        `;

        renderShowsForDate(initialDate);
      }

      const dlg = document.getElementById('bookingDialog');
      if (dlg) dlg.showModal();
    })
    .catch(err => {
      console.error(err);
      toast('Failed to load showtimes');
    });
}

function renderShowsForDate(dateStr, tabEl) {
  if (tabEl) {
    document.querySelectorAll('.date-tab').forEach(t => t.classList.remove('selected'));
    tabEl.classList.add('selected');
  }

  const container = document.getElementById('showtimeSlotsContainer');
  if (!container) return;

  const filteredShows = currentMovieShows.filter(s => s.date === dateStr);

  if (!filteredShows.length) {
    container.innerHTML = '<p style="color:#888;margin-top:16px">No shows on this date.</p>';
    return;
  }

  // Group by theatre name
  const theatres = {};
  filteredShows.forEach(s => {
    if (!theatres[s.theatre]) theatres[s.theatre] = [];
    theatres[s.theatre].push(s);
  });

  container.innerHTML = Object.keys(theatres).map(tName => `
    <div style="margin-top:16px;border-bottom:1px solid #eee;padding-bottom:14px">
      <h4 style="margin:0 0 8px;font-size:14px;color:#1a1a1a">🏢 ${tName}</h4>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${theatres[tName].map(s => {
          const statusClass = s.status || 'available';
          const statusLabel = statusClass === 'filling_fast' ? 'Filling Fast' : (statusClass === 'almost_full' ? 'Almost Full' : 'Available');
          return `
            <button class="time-slot-btn ${statusClass}" onclick="window.location.href='/booking/seats/${s.show_id}/'">
              <strong>${s.start_time}</strong>
              <span style="font-size:10px;display:block">${s.screen} · ${statusLabel}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');
}

function openEventBooking(eventId) {
  toast('Redirecting to Event Booking...');
  window.location.href = `/booking/seats/1/`;
}

function openSigninDialog() {
  const dlg = document.getElementById('signinDialog');
  if (dlg) dlg.showModal();
}

const cityBtn = document.getElementById('cityButton');
if (cityBtn) cityBtn.addEventListener('click', openCityDialog);

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    const dlg = btn.closest('dialog');
    if (dlg) dlg.close();
  });
});

// Genre chip filtering
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
    chip.classList.add('selected');
    const genre = chip.dataset.genre;
    document.querySelectorAll('.movie-card').forEach(card => {
      const text = card.querySelector('.movie-genre-text')?.textContent || '';
      card.style.display = (genre === 'All' || text.toLowerCase().includes(genre.toLowerCase())) ? '' : 'none';
    });
  });
});

// Live Search Autocomplete Dropdown
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  const searchDropdown = document.getElementById('searchDropdown');

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.trim();
    
    if (val.length < 2) {
      if (searchDropdown) searchDropdown.style.display = 'none';
      return;
    }

    fetch(`/api/search/?q=${encodeURIComponent(val)}`)
      .then(r => r.json())
      .then(data => {
        if (!data.results || !data.results.length) {
          searchDropdown.innerHTML = '<div style="padding:10px;color:#888;font-size:12px;text-align:center">No matching movies or events found</div>';
        } else {
          searchDropdown.innerHTML = data.results.map(item => `
            <div class="search-item" onclick="handleSearchSelect('${item.type}', ${item.id})">
              <div>
                <div style="font-weight:700;font-size:13px;color:#111">${item.title}</div>
                <div style="font-size:11px;color:#666">${item.subtitle || ''}</div>
              </div>
              <span style="font-size:10px;font-weight:700;background:#eee;padding:2px 6px;border-radius:4px">${item.type.toUpperCase()}</span>
            </div>
          `).join('');
        }
        searchDropdown.style.display = 'block';
      })
      .catch(err => console.error(err));
  });

  document.addEventListener('click', (e) => {
    if (searchDropdown && !searchInput.parentElement.contains(e.target)) {
      searchDropdown.style.display = 'none';
    }
  });
}

function handleSearchSelect(type, id) {
  const searchDropdown = document.getElementById('searchDropdown');
  if (searchDropdown) searchDropdown.style.display = 'none';

  if (type === 'movie') {
    openMovieDetails(id);
  } else if (type === 'event') {
    openEventBooking(id);
  }
}
