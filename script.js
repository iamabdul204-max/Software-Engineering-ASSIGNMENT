(() => {
  'use strict';

  const STORAGE_KEY = 'orbitTransitStateV1';
  const REMEMBERED_ID_KEY = 'ssseCampusTrackRememberedId';
  const USER_PROFILES_KEY = 'ssseCampusTrackUserProfilesV1';
  const USER_CREDENTIALS_KEY = 'ssseCampusTrackUserCredentialsV1';
  const ROUTE_SCHEMA_VERSION = 2;
  const ROUTE_COLORS = ['#148f70', '#408ac8', '#9d78db'];
  const DEFAULT_ROUTES = [
    {
      id: 'R01', name: 'Sira Gate – SSSE College', busNumber: 'BUS 1', plate: 'KA 06 AB 1234',
      driver: 'Ramesh Kumar', seats: 38, capacity: 50, speed: 28, delay: 0, progress: 0.16,
      stops: [
        { name: 'Sira Gate', time: '07:20 AM', address: 'Starting point · Sira Road, Tumakuru', lat: 13.3628, lng: 77.1192 },
        { name: 'Siddaganga Extension', time: '07:30 AM', address: 'Siddaganga Extension, Tumakuru', lat: 13.3508, lng: 77.1153 },
        { name: 'Town Hall Circle', time: '07:40 AM', address: 'Town Hall Circle, Tumakuru', lat: 13.3421, lng: 77.1012 },
        { name: 'Bhadravathi / BH Road', time: '07:50 AM', address: 'BH Road, Tumakuru', lat: 13.3498, lng: 77.0955 },
        { name: 'Batawadi', time: '08:00 AM', address: 'Batawadi Main Road', lat: 13.3541, lng: 77.1202 },
        { name: 'Kyathsandra', time: '08:10 AM', address: 'Kyathsandra, Tumakuru', lat: 13.3745, lng: 77.1230 },
        { name: 'SSSE College Gate', time: '08:20 AM', address: 'Final destination · SSSE College', lat: 13.3612, lng: 77.1061 }
      ]
    },
    {
      id: 'R02', name: 'Rajiv Gandhi Nagar – SSSE College', busNumber: 'BUS 2', plate: 'KA 06 C 8042',
      driver: 'Suresh Babu', seats: 29, capacity: 50, speed: 32, delay: 0, progress: 0.22,
      stops: [
        { name: 'Rajiv Gandhi Nagar / TUDA Layout', time: '07:20 AM', address: 'Starting point · TUDA Layout', lat: 13.3492, lng: 77.0940 },
        { name: 'Maralur', time: '07:30 AM', address: 'Maralur, Tumakuru', lat: 13.3378, lng: 77.1173 },
        { name: 'SIT Back Gate', time: '07:40 AM', address: 'SIT Back Gate, Tumakuru', lat: 13.3538, lng: 77.1113 },
        { name: 'Ashok Nagar', time: '07:50 AM', address: 'Ashok Nagar, Tumakuru', lat: 13.3470, lng: 77.1030 },
        { name: 'Batawadi', time: '08:00 AM', address: 'Batawadi Main Road', lat: 13.3541, lng: 77.1202 },
        { name: 'NH-4 (toward Kyathsandra)', time: '08:10 AM', address: 'NH-4 toward Kyathsandra', lat: 13.3660, lng: 77.1210 },
        { name: 'SSSE College Gate', time: '08:20 AM', address: 'Final destination · SSSE College', lat: 13.3612, lng: 77.1061 }
      ]
    },
    {
      id: 'R03', name: 'Girls GK Hostel – SSSE College', busNumber: 'BUS 3', plate: 'KA 06 D 2918',
      driver: 'Manjunath R', seats: 21, capacity: 45, speed: 26, delay: 0, progress: 0.28,
      stops: [
        { name: 'Girls GK Hostel Area — Sri Siddhartha / Saraswathipuram / SS Puram Belt', time: '07:20 AM', address: 'Starting point · Sri Siddhartha / SS Puram belt', lat: 13.3438, lng: 77.1132 },
        { name: 'SS Puram', time: '07:30 AM', address: 'Sree Siddaganga Extension', lat: 13.3454, lng: 77.1144 },
        { name: 'Kuvempu Nagar', time: '07:40 AM', address: 'Kuvempu Nagar, Tumakuru', lat: 13.3505, lng: 77.1085 },
        { name: 'Batawadi', time: '07:50 AM', address: 'Batawadi Main Road', lat: 13.3541, lng: 77.1202 },
        { name: 'Kyathsandra', time: '08:00 AM', address: 'Kyathsandra, Tumakuru', lat: 13.3745, lng: 77.1230 },
        { name: 'SSSE College Gate', time: '08:10 AM', address: 'Final destination · SSSE College', lat: 13.3612, lng: 77.1061 }
      ]
    }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const loadSavedState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      return parsed && Array.isArray(parsed.routes) ? parsed : null;
    } catch (error) {
      console.error('Unable to read saved transit settings.', error);
      return null;
    }
  };
  const loadRememberedId = () => {
    try {
      return localStorage.getItem(REMEMBERED_ID_KEY) || '';
    } catch (error) {
      console.error('Unable to read the remembered campus ID.', error);
      return '';
    }
  };
  const loadUserProfiles = () => {
    try {
      const saved = localStorage.getItem(USER_PROFILES_KEY);
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      console.error('Unable to read saved campus user names.', error);
      return {};
    }
  };
  const userProfiles = loadUserProfiles();
  const loadUserCredentials = () => {
    try {
      const saved = localStorage.getItem(USER_CREDENTIALS_KEY);
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (error) {
      console.error('Unable to read saved campus credentials.', error);
      return {};
    }
  };
  const userCredentials = loadUserCredentials();
  const loaded = loadSavedState();
  const state = {
    routes: loaded?.routeSchemaVersion === ROUTE_SCHEMA_VERSION && loaded?.routes?.length ? loaded.routes : clone(DEFAULT_ROUTES),
    selectedRouteId: loaded?.selectedRouteId || 'R01',
    role: 'student',
    name: 'Student',
    view: 'home',
    authMode: 'signin',
    delayDismissed: false,
    notifications: loaded?.notifications !== false,
    speed: Number(loaded?.speed) || 1,
    theme: loaded?.theme === 'light' ? 'light' : 'dark',
    layer: loaded?.layer === 'terrain' ? 'terrain' : 'street',
    mapPerspective: loaded?.mapPerspective === '3d' ? '3d' : '2d',
    paused: false,
    animationTime: 0,
    lastFrame: 0,
    toastTimer: null
  };

  const normalizeCampusId = (id) => id.trim().toUpperCase();
  const displayNameFromId = (id) => {
    const words = id.trim().split(/\s+/);
    return words.length > 1 && words.every((word) => !/\d/.test(word)) ? id.trim() : '';
  };
  const findUserProfile = (id, role) => {
    const profile = userProfiles[normalizeCampusId(id)];
    return profile && profile.role === role && typeof profile.name === 'string' && profile.name.trim()
      ? { name: profile.name.trim(), role: profile.role }
      : null;
  };
  const credentialKey = (id, role) => `${role}:${normalizeCampusId(id)}`;
  const saveUserCredential = (id, password, role) => {
    const key = credentialKey(id, role);
    try {
      localStorage.setItem(USER_CREDENTIALS_KEY, JSON.stringify({ ...userCredentials, [key]: password }));
      userCredentials[key] = password;
      return true;
    } catch (error) {
      console.error('Unable to save the campus account password.', error);
      showToast('Could not save your account on this device. Check this browser’s storage settings.');
      return false;
    }
  };
  const saveUserProfile = (id, name, role) => {
    const key = normalizeCampusId(id);
    const profile = { name: name.trim(), role };
    try {
      localStorage.setItem(USER_PROFILES_KEY, JSON.stringify({ ...userProfiles, [key]: profile }));
      userProfiles[key] = profile;
      return true;
    } catch (error) {
      console.error('Unable to save the campus user name.', error);
      showToast('Could not save your name on this device. Check this browser’s storage settings.');
      return false;
    }
  };

  const route = () => state.routes.find((item) => item.id === state.selectedRouteId) || state.routes[0];
  const currentStopIndex = (item = route()) => Math.min(item.stops.length - 1, Math.floor(item.progress || 0));
  const nextStopIndex = (item = route()) => Math.min(item.stops.length - 1, currentStopIndex(item) + 1);
  const progressWithinLeg = (item = route()) => Math.max(0, Math.min(1, (item.progress || 0) - currentStopIndex(item)));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        routeSchemaVersion: ROUTE_SCHEMA_VERSION,
        routes: state.routes,
        selectedRouteId: state.selectedRouteId,
        notifications: state.notifications,
        speed: state.speed,
        theme: state.theme,
        layer: state.layer,
        mapPerspective: state.mapPerspective
      }));
    } catch (error) {
      console.error('Unable to save transit settings.', error);
      showToast('Could not save your changes. Check this browser’s storage settings.');
    }
  };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const showToast = (message) => {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  };
  let authErrorFocusTarget = null;
  const showAuthError = (focusTarget) => {
    authErrorFocusTarget = focusTarget;
    const dialog = $('#auth-error-dialog');
    dialog.classList.remove('hidden');
    $('#auth-error-retry').focus();
  };
  const closeAuthError = () => {
    $('#auth-error-dialog').classList.add('hidden');
    if (authErrorFocusTarget) authErrorFocusTarget.focus();
    authErrorFocusTarget = null;
  };
  const allStopsCount = () => state.routes.reduce((sum, item) => sum + item.stops.length, 0);

  let map;
  let routeLine;
  let routeHaloLine;
  let traveledLine;
  let busMarker;
  let stopMarkers = [];
  let tileLayer;
  let animationFrame;

  function formatArrival(item, index) {
    const [clock, rawPeriod] = item.stops[index].time.trim().toUpperCase().split(/\s+/);
    const period = rawPeriod;
    const [rawHours, rawMinutes] = clock.split(':').map(Number);
    let hours = rawHours % 12 + (period === 'PM' ? 12 : 0);
    const total = (hours * 60 + rawMinutes + (item.delay || 0)) % (24 * 60);
    const h = Math.floor(total / 60) % 24;
    const m = total % 60;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
  }

  function etaMinutes(item = route()) {
    if (!item.stops.length || nextStopIndex(item) === currentStopIndex(item) && item.progress >= item.stops.length - 1) return 0;
    const speed = clamp(Number(item.speed) || 28, 8, 100);
    const now = currentStopIndex(item);
    const next = nextStopIndex(item);
    const a = item.stops[now];
    const b = item.stops[next];
    const latKm = (b.lat - a.lat) * 111.32;
    const lngKm = (b.lng - a.lng) * 111.32 * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180);
    const km = Math.sqrt(latKm * latKm + lngKm * lngKm);
    const remaining = km * (1 - progressWithinLeg(item));
    return Math.max(1, Math.ceil((remaining / speed) * 60 + (item.delay || 0)));
  }

  function renderHeader() {
    const d = new Date();
    const displayName = typeof state.name === 'string' && state.name.trim() ? state.name.trim() : 'Student';
    $('#header-date').textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
    $('#home-date').textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase();
    $('#profile-name').textContent = displayName;
    $('.profile-avatar').textContent = displayName.charAt(0).toUpperCase();
    $('#welcome-name').textContent = displayName;
    $('#total-stops-stat').textContent = allStopsCount();
    $('#route-count-stat').textContent = `${state.routes.length} routes`;
    $('#admin-routes-count').textContent = String(state.routes.length).padStart(2, '0');
    $('#admin-active-count').innerHTML = `${state.routes.length} <span>/ ${state.routes.length}</span>`;
    document.body.classList.toggle('light-theme', state.theme === 'light');
    $('#theme-toggle').checked = state.theme === 'dark';
    $('#notification-toggle').checked = state.notifications;
    $$('.speed-option').forEach((button) => button.classList.toggle('active', Number(button.dataset.speed) === state.speed));
    $$('.layer-option').forEach((button) => button.classList.toggle('active', button.dataset.layer === state.layer));
    renderMapPerspective();
  }

  function renderMapPerspective() {
    const is3d = state.mapPerspective === '3d';
    $('#map-container-wrap').classList.toggle('map-3d', is3d);
    $$('[data-map-perspective]').forEach((button) => {
      const active = button.dataset.mapPerspective === state.mapPerspective;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function setMapPerspective(perspective) {
    if (perspective !== '2d' && perspective !== '3d') return;
    state.mapPerspective = perspective;
    renderMapPerspective();
    applyLayer();
    saveState();
  }

  function renderRoutes() {
    const cardContainer = $('#route-cards');
    cardContainer.innerHTML = '';
    state.routes.forEach((item) => {
      const button = document.createElement('button');
      button.className = `route-card${item.id === state.selectedRouteId ? ' active' : ''}`;
      button.type = 'button';
      button.dataset.route = item.id;
      button.innerHTML = `<span class="route-card-icon"><i class="fa-solid fa-bus-simple"></i></span><span><strong>${escapeHtml(item.id)} · ${escapeHtml(item.name)}</strong><small>${escapeHtml(item.busNumber)} · ${item.stops.length} stops</small></span>`;
      cardContainer.appendChild(button);
    });
    $('#student-bus-label').textContent = `${route().id} · ${route().name}`;
    $('#student-driver-label').textContent = `Driver · ${route().driver}`;
    $('#home-route-label').textContent = `${route().busNumber} · ${route().name}`;
    $('#timeline-route-name').innerHTML = `${escapeHtml(route().name)} <span>· ${escapeHtml(route().id)}</span>`;
    const mapRouteSelect = $('#map-route-select');
    mapRouteSelect.innerHTML = '';
    state.routes.forEach((item) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = `${item.busNumber} · ${item.id} — ${item.name}`;
      mapRouteSelect.appendChild(option);
    });
    mapRouteSelect.value = state.selectedRouteId;
    $('#map-bus-label').textContent = `${route().busNumber} · ${route().plate}`;
    $('#map-bus-driver').textContent = `Driver · ${route().driver}`;
    $('#map-route-legend-id').textContent = route().id;
  }

  function renderTimeline() {
    const item = route();
    const root = $('#stop-timeline');
    const query = $('#stop-search').value.trim().toLowerCase();
    const current = currentStopIndex(item);
    const next = nextStopIndex(item);
    const eta = etaMinutes(item);
    const visibleStops = item.stops.map((stop, index) => ({ stop, index })).filter(({ stop }) => !query || `${stop.name} ${stop.address}`.toLowerCase().includes(query));
    $('#timeline-progress-text').textContent = item.delay ? `Traffic delay · ${item.delay} minutes added` : `Bus is approaching ${item.stops[next]?.name || 'its destination'}`;
    if (!visibleStops.length) {
      root.innerHTML = '<div class="stop-empty">No stops match that search. Try another name.</div>';
    } else {
      root.innerHTML = visibleStops.map(({ stop, index }) => {
        const passed = index < current;
        const isNext = index === next && index !== current;
        const isCurrent = index === current;
        const status = passed ? 'PASSED' : isNext ? 'NEXT STOP' : isCurrent ? 'IN PROGRESS' : 'UPCOMING';
        let distance = '';
        if (index > current) {
          let distanceKm = 0;
          for (let leg = current; leg < index; leg += 1) {
            const start = item.stops[leg];
            const end = item.stops[leg + 1];
            const latKm = (end.lat - start.lat) * 111.32;
            const lngKm = (end.lng - start.lng) * 111.32 * Math.cos(start.lat * Math.PI / 180);
            distanceKm += Math.sqrt(latKm * latKm + lngKm * lngKm) * (leg === current ? 1 - progressWithinLeg(item) : 1);
          }
          distance = `${Math.max(0.1, distanceKm).toFixed(1)} km`;
        }
        const arrival = isNext ? `${String(Math.floor(eta / 60)).padStart(2, '0')}:${String(eta % 60).padStart(2, '0')}` : formatArrival(item, index).replace(' ', ' ');
        const timeLabel = isNext ? 'LIVE ETA' : index > current ? (index - current) * 2 + eta + ' min' : passed ? 'Departed' : 'On route';
        return `<article class="stop-row ${passed ? 'passed' : isNext ? 'next' : ''}"><span class="stop-track"></span><span class="stop-node">${passed ? '<i class="fa-solid fa-check"></i>' : isCurrent ? '<i class="fa-solid fa-bus-simple"></i>' : index + 1}</span><div class="stop-main"><div><span class="stop-name">${escapeHtml(stop.name)}</span><span class="stop-state">${status}</span></div><span class="stop-address">${escapeHtml(stop.address || 'Tumakuru')}</span></div><div class="stop-time">${isNext ? `<strong>${eta}<small> min</small></strong>` : `<strong>${arrival}</strong>`}<small>${isNext ? timeLabel : `<span class="stop-distance"><i class="fa-solid fa-location-arrow"></i> ${distance || timeLabel}</span>`}</small></div></article>`;
      }).join('');
    }
    const nextStop = item.stops[next];
    $('#next-stop-name').textContent = nextStop?.name || 'Route complete';
    $('#home-eta').innerHTML = `${String(eta).padStart(2, '0')}<small> min</small>`;
    $('#next-arrival-eta').innerHTML = `${String(eta).padStart(2, '0')}<small>min</small>`;
    $('#next-arrival-stop').textContent = nextStop?.name || 'Route complete';
    let nextDistance = 0;
    if (nextStop) {
      const currentCoordinates = item.stops[current];
      const latKm = (nextStop.lat - currentCoordinates.lat) * 111.32;
      const lngKm = (nextStop.lng - currentCoordinates.lng) * 111.32 * Math.cos(currentCoordinates.lat * Math.PI / 180);
      nextDistance = Math.max(.1, Number((Math.sqrt(latKm * latKm + lngKm * lngKm) * (1 - progressWithinLeg(item))).toFixed(1)));
    }
    $('#next-arrival-detail').textContent = `${nextDistance.toFixed(1)} km to your next stop`;
    $('#map-next-stop').textContent = nextStop?.name || 'Route complete';
    $('#map-eta').innerHTML = `${String(eta).padStart(2, '0')}<span>min</span>`;
    $('#active-buses-stat').textContent = state.routes.length;
    $('#home-route-start').textContent = item.stops[0]?.name || 'Route start';
    $('#home-route-destination').textContent = item.stops[item.stops.length - 1]?.name || 'Route destination';
    $('#hero-eta-stop').textContent = `APPROACHING ${(nextStop?.name || 'DESTINATION').toUpperCase()}`;
    $('#hero-eta-minutes').innerHTML = `${String(eta).padStart(2, '0')} <small>MIN</small>`;
    $('#student-route-start').textContent = item.stops[0]?.name || 'Route start';
    $('#student-route-destination').textContent = item.stops[item.stops.length - 1]?.name || 'Route destination';
    $('#delay-banner').classList.toggle('hidden', !(item.delay > 0) || state.delayDismissed);
    $('#delay-title').textContent = item.delay ? `Traffic is adding ${item.delay} minutes` : '';
    $('#delay-description').textContent = item.delay ? `Your ${item.name} arrival times have been adjusted.` : '';
    $('#delay-amount').textContent = item.delay ? `+${item.delay} min` : '';
    renderAlerts();
    renderMapLayers();
  }

  function renderAdminRouteOptions() {
    const select = $('#admin-route');
    const previous = select.value || state.selectedRouteId;
    select.innerHTML = state.routes.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.id)} · ${escapeHtml(item.name)}</option>`).join('');
    select.value = state.routes.some((item) => item.id === previous) ? previous : state.selectedRouteId;
    if (!state.routes.some((item) => item.id === select.value)) select.selectedIndex = 0;
    renderAdminForm();
  }

  function renderAdminForm() {
    const item = state.routes.find((candidate) => candidate.id === $('#admin-route').value) || route();
    $('#admin-bus-number').value = item.busNumber;
    $('#admin-plate').value = item.plate;
    $('#admin-driver').value = item.driver;
    $('#admin-seats').value = item.seats;
    $('#admin-seats').max = item.capacity || 60;
    $('#admin-speed').value = item.speed;
    $('#admin-stop-count').textContent = `· ${item.stops.length} stops`;
    $('#admin-current-delay').innerHTML = `${item.delay}<small> MIN</small>`;
    $('#admin-stops').innerHTML = item.stops.map((stop, index) => `<div class="admin-stop-row" data-stop-index="${index}"><span class="admin-stop-index">${String(index + 1).padStart(2, '0')}</span><input class="admin-stop-name" aria-label="Stop ${index + 1} name" value="${escapeHtml(stop.name)}"><input class="admin-stop-time" aria-label="Stop ${index + 1} arrival time" value="${escapeHtml(stop.time)}" placeholder="08:30 AM"><button class="remove-stop" type="button" aria-label="Remove ${escapeHtml(stop.name)}" title="Remove stop"><i class="fa-solid fa-xmark"></i></button></div>`).join('');
  }

  function renderAlerts() {
    const delayed = state.routes.filter((item) => item.delay > 0);
    $('#alerts-content').innerHTML = !state.notifications
      ? '<div class="alert-empty"><i class="fa-regular fa-bell-slash"></i><span>Delay alerts are muted. Turn notifications back on in Settings.</span></div>'
      : delayed.length
        ? delayed.map((item) => `<article class="alert-item"><span class="alert-item-icon"><i class="fa-solid fa-triangle-exclamation"></i></span><div><strong>${escapeHtml(item.id)} · ${escapeHtml(item.name)} delayed</strong><p>Traffic has added ${item.delay} minutes to this route’s estimated arrivals.</p><small>JUST NOW · LIVE UPDATE</small></div></article>`).join('')
        : '<div class="alert-empty"><i class="fa-solid fa-circle-check"></i><span>All clear. No active bus delays right now.</span></div>';
  }

  function routeLatLngs() {
    return route().stops.map((stop) => [stop.lat, stop.lng]);
  }

  function setBusCoordinates(latlng) {
    if (!busMarker || !map) return;
    busMarker.setLatLng(latlng);
    $('#map-coordinates').textContent = `${latlng[0].toFixed(4)}° N   ${latlng[1].toFixed(4)}° E`;
  }

  function getBusCoordinates(item = route()) {
    if (item.stops.length === 1) return [item.stops[0].lat, item.stops[0].lng];
    const leg = currentStopIndex(item);
    const start = item.stops[leg];
    const end = item.stops[Math.min(leg + 1, item.stops.length - 1)];
    const t = progressWithinLeg(item);
    return [start.lat + (end.lat - start.lat) * t, start.lng + (end.lng - start.lng) * t];
  }

  function renderMapLayers() {
    if (!map || !routeLine || !tileLayer) return;
    const item = route();
    const lineColor = ROUTE_COLORS[Math.max(0, state.routes.indexOf(item)) % ROUTE_COLORS.length];
    const points = routeLatLngs();
    routeLine.setLatLngs(points);
    if (routeHaloLine) routeHaloLine.setLatLngs(points);
    routeLine.setStyle({ color: lineColor });
    if (traveledLine) {
      traveledLine.setLatLngs(points.slice(0, currentStopIndex(item) + 1).concat([getBusCoordinates(item)]));
      traveledLine.setStyle({ color: lineColor });
    }
    stopMarkers.forEach((marker) => map.removeLayer(marker));
    stopMarkers = item.stops.map((stop, index) => {
      const current = index === currentStopIndex(item);
      const next = index === nextStopIndex(item) && !current;
      const label = `<span class="map-stop-label${current ? ' current' : ''}${next ? ' next' : ''}"><span class="stop-map-dot"></span>${escapeHtml(stop.name)}</span>`;
      const marker = L.marker([stop.lat, stop.lng], {
        icon: L.divIcon({ className: 'bus-stop-icon', html: label, iconSize: [1, 1], iconAnchor: [0, 0] }),
        keyboard: true,
        title: stop.name,
        alt: stop.name,
        zIndexOffset: current ? 550 : 300
      });
      marker.addTo(map);
      marker.bindPopup(`<strong>${escapeHtml(stop.name)}</strong><br>${escapeHtml(formatArrival(item, index))}`);
      return marker;
    });
    busMarker.setIcon(L.divIcon({
      className: 'bus-div-icon',
      html: '<div class="bus-marker"><span class="bus-marker-core"><i class="fa-solid fa-bus-simple"></i></span></div>',
      iconSize: [46, 46],
      iconAnchor: [23, 23]
    }));
    const busTitle = `${item.busNumber} · ${item.name}`;
    busMarker.options.title = busTitle;
    if (busMarker.getElement()) {
      busMarker.getElement().title = busTitle;
      busMarker.getElement().setAttribute('aria-label', `${busTitle} live location`);
    }
    setBusCoordinates(getBusCoordinates(item));
    if (state.view === 'map') requestAnimationFrame(() => map.invalidateSize());
  }

  function applyLayer() {
    if (!map) return;
    const satellite = state.mapPerspective === '3d';
    const url = satellite
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : state.layer === 'terrain'
        ? 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    if (tileLayer) map.removeLayer(tileLayer);
    tileLayer = L.tileLayer(url, {
      maxZoom: !satellite && state.layer === 'terrain' ? 17 : 19,
      attribution: satellite
        ? 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
        : state.layer === 'terrain'
          ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &middot; <a href="https://opentopomap.org">OpenTopoMap</a>'
          : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });
    tileLayer.addTo(map);
  }

  function initializeMap() {
    if (map || typeof L === 'undefined') return;
    map = L.map('map', { zoomControl: false, scrollWheelZoom: false, preferCanvas: true }).setView([13.3465, 77.1125], 13);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    const item = route();
    const lineColor = ROUTE_COLORS[0];
    routeLine = L.polyline(routeLatLngs(), { color: lineColor, weight: 5, opacity: .84, lineCap: 'round', lineJoin: 'round' }).addTo(map);
    routeHaloLine = L.polyline(routeLatLngs(), { color: '#ffffff', weight: 8, opacity: .8, lineCap: 'round', lineJoin: 'round' }).addTo(map).bringToBack();
    traveledLine = L.polyline([], { color: lineColor, weight: 6, opacity: .98, lineCap: 'round', lineJoin: 'round' }).addTo(map);
    busMarker = L.marker(getBusCoordinates(item), { keyboard: false, zIndexOffset: 1000, title: `${item.busNumber} live location` }).addTo(map);
    applyLayer();
    renderMapLayers();
    map.fitBounds(routeLine.getBounds(), { padding: [55, 65], maxZoom: 15 });
    requestAnimationFrame(() => map.invalidateSize());
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = requestAnimationFrame(animateBus);
  }

  function animateBus(timestamp) {
    if (state.lastFrame) {
      const elapsed = Math.min(60, timestamp - state.lastFrame);
      if (!state.paused) {
        state.animationTime += elapsed * state.speed;
        if (state.animationTime >= 1300) {
          state.animationTime = 0;
          const item = route();
          item.progress += .006;
          if (item.progress >= item.stops.length - 1) item.progress = 0;
          const coordinates = getBusCoordinates(item);
          const icon = $('.bus-marker-core');
          if (icon && item.stops.length > 1) {
            const start = item.stops[currentStopIndex(item)];
            const end = item.stops[nextStopIndex(item)];
            const bearing = Math.atan2(end.lng - start.lng, end.lat - start.lat) * 180 / Math.PI;
            icon.style.transform = `rotate(${bearing}deg)`;
          }
          setBusCoordinates(coordinates);
          renderTimeline();
          if (traveledLine) {
            const coords = item.stops.slice(0, currentStopIndex(item) + 1).map((stop) => [stop.lat, stop.lng]);
            traveledLine.setLatLngs(coords.concat([coordinates]));
          }
        }
      }
    }
    state.lastFrame = timestamp;
    animationFrame = requestAnimationFrame(animateBus);
  }

  function switchView(view) {
    if (!['home', 'student', 'admin', 'map'].includes(view)) return;
    state.view = view;
    $$('.view').forEach((panel) => panel.classList.toggle('active', panel.id === `view-${view}`));
    $$('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
    $('#alerts-popover').classList.add('hidden');
    if (view === 'admin') renderAdminForm();
    if (view === 'map') {
      initializeMap();
      window.setTimeout(() => map && map.invalidateSize(), 50);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectRoute(id) {
    if (!state.routes.some((item) => item.id === id)) return;
    state.selectedRouteId = id;
    state.delayDismissed = false;
    renderRoutes();
    renderTimeline();
    renderAdminRouteOptions();
    if (map) {
      renderMapLayers();
      map.fitBounds(routeLine.getBounds(), { padding: [55, 65], maxZoom: 15 });
    }
    saveState();
  }

  function setDelay(amount) {
    const item = route();
    item.delay = Math.max(0, (Number(item.delay) || 0) + amount);
    state.delayDismissed = false;
    renderTimeline();
    renderAdminForm();
    saveState();
    showToast(amount > 0 ? `${item.id} delay updated. Live ETAs have been adjusted.` : `${item.id} delay cleared. The schedule is back on track.`);
  }

  function readAdminFields() {
    const item = state.routes.find((candidate) => candidate.id === $('#admin-route').value);
    if (!item) return false;
    const busNumber = $('#admin-bus-number').value.trim();
    const plate = $('#admin-plate').value.trim();
    const driver = $('#admin-driver').value.trim();
    const seats = Number($('#admin-seats').value);
    const speed = Number($('#admin-speed').value);
    if (!busNumber || !plate || !driver) {
      showToast('Please enter a bus number, registration plate, and driver name.');
      return false;
    }
    const seatLimit = item.capacity || 60;
    if (!Number.isInteger(seats) || seats < 0 || seats > seatLimit || !Number.isFinite(speed) || speed < 1 || speed > 120) {
      showToast(`Occupied seats must be 0–${seatLimit} and average speed must be 1–120 km/h.`);
      return false;
    }
    const rows = $$('.admin-stop-row');
    if (!rows.length) {
      showToast('A route must have at least one stop.');
      return false;
    }
    const stops = rows.map((row) => {
      const original = item.stops[Number(row.dataset.stopIndex)] || {};
      return { ...original, name: $('.admin-stop-name', row).value.trim(), time: $('.admin-stop-time', row).value.trim() };
    });
    if (stops.some((stop) => !stop.name || !/^(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM)$/i.test(stop.time))) {
      showToast('Each stop needs a name and a valid time, such as 08:35 AM.');
      return false;
    }
    item.busNumber = busNumber;
    item.plate = plate;
    item.driver = driver;
    item.seats = seats;
    item.speed = speed;
    item.stops = stops;
    return true;
  }

  function openSettings() {
    $('#drawer-backdrop').classList.remove('hidden');
    $('#settings-drawer').classList.add('open');
    $('#settings-drawer').setAttribute('aria-hidden', 'false');
    $('#alerts-popover').classList.add('hidden');
    $('.drawer-close').focus();
  }

  function closeSettings() {
    $('#drawer-backdrop').classList.add('hidden');
    $('#settings-drawer').classList.remove('open');
    $('#settings-drawer').setAttribute('aria-hidden', 'true');
  }

  function setAuthRole(role) {
    const isAdmin = role === 'admin';
    $('#auth-role').value = isAdmin ? 'admin' : 'student';
    $('#auth-screen').classList.toggle('role-admin', isAdmin);
    $('.role-switch').dataset.active = isAdmin ? 'admin' : 'student';
    $$('.role-option').forEach((button) => {
      const active = button.dataset.authRole === $('#auth-role').value;
      button.classList.toggle('active', active);
      button.setAttribute('aria-checked', String(active));
    });
    $('#auth-id-label').textContent = isAdmin ? 'Admin name / Staff ID' : 'Student name / USN / Staff ID';
    $('#auth-id').placeholder = isAdmin ? 'e.g. Alex Morgan or ADMIN-042' : 'e.g. Alex Morgan or 1SS23CS042';
    $('#bus-status').textContent = isAdmin ? 'FLEET TEAM ON DECK' : 'READY FOR YOUR RIDE';
    updateAuthCopy();
  }

  function updateAuthCopy() {
    const isAdmin = $('#auth-role').value === 'admin';
    const isSignup = state.authMode === 'signup';
    $('#auth-role-label').textContent = isSignup ? 'Creating an account as' : 'Signing in as';
    $('#auth-form-title').textContent = isSignup
      ? `Create ${isAdmin ? 'Admin' : 'Student'} Account`
      : isAdmin ? 'Transport Admin' : 'Welcome';
    $('#auth-form-copy').textContent = isSignup
      ? 'Add your name and campus ID to get started.'
      : isAdmin ? 'Sign in to manage routes, fleet, and live operations.' : 'Sign in to track your campus bus in real time.';
    $('#auth-submit-label').textContent = isSignup ? 'Create your account' : 'Sign In to SSSE CampusTrack';
  }

  function setPasswordVisibility(visible) {
    const password = $('#auth-password');
    const toggle = $('#auth-password-toggle');
    password.type = visible ? 'text' : 'password';
    toggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.querySelector('span').textContent = visible ? 'HIDE' : 'SHOW';
    $('#auth-screen').classList.toggle('password-visible', visible);
  }

  function trackBusMovement(input) {
    $('#auth-screen').classList.add('is-typing');
    $('#auth-screen').classList.remove('is-password');
    $('#bus-status').textContent = input.value ? 'BUS PICKING UP SPEED' : 'READY FOR YOUR RIDE';
  }

  function handleAuthentication(event) {
    event.preventDefault();
    const id = $('#auth-id').value.trim();
    const password = $('#auth-password').value;
    const role = $('#auth-role').value;
    const isSignup = state.authMode === 'signup';
    const profile = findUserProfile(id, role);
    const key = credentialKey(id, role);
    let displayName = profile?.name || $('#auth-name').value.trim() || displayNameFromId(id);
    if (!id || !password) {
      showToast('Enter both your campus ID and password.');
      return;
    }
    if (isSignup) {
      if (userCredentials[key]) {
        showToast('An account with this campus ID already exists. Please sign in.');
        return;
      }
    } else if (!userCredentials[key]) {
      if (profile) {
        showToast('This account needs a password. Choose Create account to set one.');
        return;
      }
      $('#auth-password').value = '';
      showAuthError($('#auth-id'));
      return;
    } else if (userCredentials[key] !== password) {
      $('#auth-password').value = '';
      showAuthError($('#auth-password'));
      return;
    }
    if (!displayName) {
      if (!isSignup) {
        $('#auth-name-label').textContent = 'Full name (first sign-in)';
        $('#auth-name').placeholder = 'Enter your full name';
        $('#name-field').classList.remove('hidden');
      }
      $('#auth-name').focus();
      showToast(isSignup
        ? 'Add your name, or enter your full name in the campus ID field.'
        : 'Enter your full name once to display it on your profile.');
      return;
    }
    if (!saveUserProfile(id, displayName, role)) return;
    if (isSignup && !saveUserCredential(id, password, role)) return;
    try {
      if ($('#remember-me').checked) localStorage.setItem(REMEMBERED_ID_KEY, id);
      else localStorage.removeItem(REMEMBERED_ID_KEY);
    } catch (error) {
      console.error('Unable to save the remembered campus ID.', error);
    }
    state.role = role;
    state.name = displayName;
    if (state.role === 'admin' && !/admin|transport|staff/i.test(displayName)) state.name = `${displayName} · Admin`;
    const authScreen = $('#auth-screen');
    if (authScreen.classList.contains('is-success')) return;
    authScreen.classList.add('is-success');
    $('#bus-status').textContent = 'HAVE A GREAT RIDE!';
    $('#auth-submit').disabled = true;
    const finishLogin = () => {
      authScreen.classList.add('hidden');
      $('#app-shell').classList.remove('hidden');
      renderHeader();
      renderRoutes();
      renderTimeline();
      renderAdminRouteOptions();
      switchView('home');
      showToast(state.authMode === 'signup' ? 'Your demo account is ready. Welcome to SSSE CampusTrack!' : 'You’re all set. Welcome back!');
    };
    const exitDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 920;
    window.setTimeout(finishLogin, exitDelay);
  }

  function setAuthMode(mode) {
    if (mode !== state.authMode) $('#auth-name').value = '';
    state.authMode = mode;
    $$('.auth-tab').forEach((tab) => {
      const active = tab.dataset.authTab === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    $('#name-field').classList.toggle('hidden', mode !== 'signup');
    $('#auth-name-label').textContent = 'Full name';
    $('#auth-name').placeholder = 'e.g. Alex Morgan';
    $('#auth-name').required = false;
    updateAuthCopy();
    $('#auth-password').autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
  }

  function addStop() {
    const item = state.routes.find((candidate) => candidate.id === $('#admin-route').value) || route();
    const last = item.stops[item.stops.length - 1];
    item.stops.push({
      name: 'New bus stop',
      time: last?.time || '08:30 AM',
      address: 'Tumakuru',
      lat: last?.lat ?? 13.3465,
      lng: (last?.lng ?? 77.1125) + .002
    });
    renderAdminForm();
    $('#admin-stops').lastElementChild?.querySelector('.admin-stop-name').focus();
  }

  function init() {
    const neonControlSelector = '.button, .auth-tab, .role-option, .demo-link, .map-perspective-toggle button, .map-control-button, .map-controls button, .nav-item, .icon-button, .profile-button';
    $$(neonControlSelector).forEach((button) => button.classList.add('neon-control'));
    document.addEventListener('mousemove', (event) => {
      const control = event.target instanceof Element ? event.target.closest(neonControlSelector) : null;
      if (!control) return;
      const bounds = control.getBoundingClientRect();
      control.style.setProperty('--x', `${event.clientX - bounds.left}px`);
      control.style.setProperty('--y', `${event.clientY - bounds.top}px`);
    });

    const rememberedId = loadRememberedId();
    if (rememberedId) {
      $('#auth-id').value = rememberedId;
      $('#remember-me').checked = true;
    }
    setAuthMode(state.authMode);
    setAuthRole('student');
    $('#auth-form').addEventListener('submit', handleAuthentication);
    $('#auth-error-retry').addEventListener('click', closeAuthError);
    $('#auth-error-close').addEventListener('click', closeAuthError);
    $$('.auth-tab').forEach((tab) => tab.addEventListener('click', () => setAuthMode(tab.dataset.authTab)));
    $$('.role-option').forEach((button) => button.addEventListener('click', () => setAuthRole(button.dataset.authRole)));
    [$('#auth-id'), $('#auth-name')].forEach((input) => {
      input.addEventListener('focus', () => trackBusMovement(input));
      input.addEventListener('input', () => trackBusMovement(input));
      input.addEventListener('blur', () => {
        if (!$('#auth-id').matches(':focus') && !$('#auth-name').matches(':focus')) {
          $('#auth-screen').classList.remove('is-typing');
        }
      });
    });
    const passwordField = $('.password-field');
    passwordField.addEventListener('focusin', () => {
      $('#auth-screen').classList.remove('is-typing');
      $('#auth-screen').classList.add('is-password');
      $('#bus-status').textContent = 'PASSWORD PROTECTED';
    });
    passwordField.addEventListener('focusout', (event) => {
      if (!passwordField.contains(event.relatedTarget)) {
        $('#auth-screen').classList.remove('is-password', 'password-visible');
        setPasswordVisibility(false);
        $('#bus-status').textContent = 'READY FOR YOUR RIDE';
      }
    });
    $('#auth-password-toggle').addEventListener('click', () => {
      const visible = $('#auth-password').type === 'password';
      setPasswordVisibility(visible);
      $('#bus-status').textContent = visible ? 'PASSWORD VISIBLE' : 'PASSWORD PROTECTED';
    });
    $('#forgot-password').addEventListener('click', () => {
      showToast('Password recovery is not available in this demo. Contact the SSSE transport office.');
    });
    $('#demo-login').addEventListener('click', () => {
      const demoName = $('#auth-role').value === 'admin' ? 'Transport Admin' : 'Alex Morgan';
      setAuthMode('signin');
      $('#auth-id').value = demoName;
      $('#auth-password').value = 'demo-access';
      $('#auth-name').value = demoName;
      const role = $('#auth-role').value;
      if (!saveUserProfile(demoName, demoName, role)) return;
      if (!saveUserCredential(demoName, 'demo-access', role)) return;
      $('#auth-form').requestSubmit();
    });
    $$('.nav-item').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
    $$('[data-go]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.go)));
    $('#route-cards').addEventListener('click', (event) => {
      const card = event.target.closest('[data-route]');
      if (card) selectRoute(card.dataset.route);
    });
    $('#map-route-select').addEventListener('change', () => selectRoute($('#map-route-select').value));
    $('#stop-search').addEventListener('input', renderTimeline);
    $('#timeline-map-button').addEventListener('click', () => switchView('map'));
    $('#dismiss-delay').addEventListener('click', () => {
      state.delayDismissed = true;
      $('#delay-banner').classList.add('hidden');
    });
    $('#admin-route').addEventListener('change', () => {
      const selected = $('#admin-route').value;
      if (selected !== state.selectedRouteId) selectRoute(selected);
      renderAdminForm();
    });
    $('#add-stop').addEventListener('click', addStop);
    $('#admin-stops').addEventListener('click', (event) => {
      const button = event.target.closest('.remove-stop');
      if (!button) return;
      const rows = $$('.admin-stop-row');
      if (rows.length === 1) {
        showToast('A route must have at least one stop.');
        return;
      }
      state.routes.find((item) => item.id === $('#admin-route').value).stops.splice(Number(button.closest('.admin-stop-row').dataset.stopIndex), 1);
      renderAdminForm();
    });
    $('#save-admin').addEventListener('click', () => {
      if (!readAdminFields()) return;
      state.selectedRouteId = $('#admin-route').value;
      renderRoutes();
      renderTimeline();
      renderAdminRouteOptions();
      renderHeader();
      if (map) {
        renderMapLayers();
        map.fitBounds(routeLine.getBounds(), { padding: [55, 65], maxZoom: 15 });
      }
      saveState();
      showToast('Route, bus, and schedule updates saved on this device.');
    });
    $('#reset-defaults').addEventListener('click', () => {
      state.routes = clone(DEFAULT_ROUTES);
      state.selectedRouteId = 'R01';
      state.delayDismissed = false;
      renderRoutes();
      renderTimeline();
      renderAdminRouteOptions();
      renderHeader();
      if (map) {
        renderMapLayers();
        map.fitBounds(routeLine.getBounds(), { padding: [55, 65], maxZoom: 15 });
      }
      saveState();
      showToast('All routes and schedules have been restored to defaults.');
    });
    $('#add-delay').addEventListener('click', () => setDelay(5));
    $('#clear-delay').addEventListener('click', () => setDelay(-route().delay));
    $('#settings-open').addEventListener('click', openSettings);
    $$('[data-close-drawer]').forEach((button) => button.addEventListener('click', closeSettings));
    $('#drawer-backdrop').addEventListener('click', closeSettings);
    $('#theme-toggle').addEventListener('change', () => {
      state.theme = $('#theme-toggle').checked ? 'dark' : 'light';
      renderHeader();
      saveState();
    });
    $('#notification-toggle').addEventListener('change', () => {
      state.notifications = $('#notification-toggle').checked;
      renderAlerts();
      saveState();
      showToast(state.notifications ? 'Delay notifications enabled.' : 'Delay notifications muted.');
    });
    $$('.speed-option').forEach((button) => button.addEventListener('click', () => {
      state.speed = Number(button.dataset.speed);
      $$('.speed-option').forEach((option) => option.classList.toggle('active', option === button));
      saveState();
      showToast(`GPS simulation speed set to ${state.speed}×.`);
    }));
    $$('.layer-option').forEach((button) => button.addEventListener('click', () => {
      state.layer = button.dataset.layer;
      $$('.layer-option').forEach((option) => option.classList.toggle('active', option === button));
      applyLayer();
      saveState();
    }));
    $('#alerts-open').addEventListener('click', () => {
      $('#alerts-popover').classList.toggle('hidden');
      $('#settings-drawer').classList.remove('open');
      $('#drawer-backdrop').classList.add('hidden');
      renderAlerts();
    });
    $('#alerts-close').addEventListener('click', () => $('#alerts-popover').classList.add('hidden'));
    $('#logout-button').addEventListener('click', () => {
      $('#alerts-popover').classList.add('hidden');
      $('#app-shell').classList.add('hidden');
      $('#auth-screen').classList.remove('hidden');
      $('#auth-screen').classList.remove('is-success', 'is-typing', 'is-password', 'password-visible');
      $('#auth-submit').disabled = false;
      setPasswordVisibility(false);
      $('#auth-password').value = '';
      setAuthMode('signin');
      switchView('home');
    });
    $$('[data-map-perspective]').forEach((button) => button.addEventListener('click', () => setMapPerspective(button.dataset.mapPerspective)));
    $('#map-center').addEventListener('click', () => {
      if (!map || !busMarker) return;
      map.setView(busMarker.getLatLng(), Math.max(map.getZoom(), 15), { animate: true });
    });
    $('#map-fit').addEventListener('click', () => map && map.fitBounds(routeLine.getBounds(), { padding: [55, 65], maxZoom: 15, animate: true }));
    $('#map-pause').addEventListener('click', () => {
      state.paused = !state.paused;
      $('#map-pause').innerHTML = state.paused ? '<i class="fa-solid fa-play"></i><span>Resume</span>' : '<i class="fa-solid fa-pause"></i><span>Pause</span>';
      $('#map-pause').title = state.paused ? 'Resume bus movement' : 'Pause bus movement';
      showToast(state.paused ? 'Bus simulation paused.' : 'Bus simulation resumed.');
    });
    $('#map-delay').addEventListener('click', () => setDelay(5));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !$('#auth-error-dialog').classList.contains('hidden')) {
        closeAuthError();
        return;
      }
      if (event.key === 'Escape') {
        closeSettings();
        $('#alerts-popover').classList.add('hidden');
      }
    });

    renderHeader();
    renderRoutes();
    renderTimeline();
    renderAdminRouteOptions();
    const mapObserver = new MutationObserver(() => {
      if ($('#view-map').classList.contains('active')) {
        initializeMap();
        requestAnimationFrame(() => map && map.invalidateSize());
      }
    });
    mapObserver.observe($('#view-map'), { attributes: true, attributeFilter: ['class'] });
    window.setInterval(() => {
      if (!$('#app-shell').classList.contains('hidden')) renderTimeline();
    }, 10000);
  }

  init();
})();
