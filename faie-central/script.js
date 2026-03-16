// script.js - FAIE Hub Logic (Ultra-Resilient Edition)

document.addEventListener('DOMContentLoaded', () => {
    
    // Safety: Memory fallback if localStorage is blocked
    function getStorage(key) {
        try { return localStorage.getItem(key); } catch(e) { return null; }
    }
    function setStorage(key, val) {
        try { localStorage.setItem(key, val); } catch(e) {}
    }

    // --- Resilient Date Helper ---
    function parseToDate(dateStr) {
        if (!dateStr) return new Date(NaN);
        // Handle YYYY-MM-DD
        if (dateStr.includes('-')) return new Date(dateStr);
        // Handle DD/MM or D/M
        if (dateStr.includes('/')) {
            const [d, m] = dateStr.split('/');
            return new Date(`2026-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
        }
        return new Date(dateStr);
    }

    let events = [];
    const stored = getStorage('faie_events');
    if (stored) {
        try { 
            events = JSON.parse(stored);
            if (!Array.isArray(events)) events = [];
        } catch(e) { 
            console.error("Storage corrupt, resetting.");
            events = []; 
        }
    }

    // Default Data if empty
    if (events.length === 0) {
        events = [
            { id: 1, Club: "IEEE", Title: "Arduino 101 Workshop", Date: "2026-10-18", Time: "14:00", EndDate: "2026-10-18", EndTime: "16:00", AllDay: false, Venue: "Lab 4" },
            { id: 2, Club: "ENGSOC", Title: "Engineering Week", Date: "2026-10-20", Time: "", EndDate: "2026-10-25", EndTime: "", AllDay: true, Venue: "FIST Atrium" }
        ];
    }

    function save() {
        setStorage('faie_events', JSON.stringify(events));
    }

    let currentFilter = 'ALL';

    const stack = document.getElementById('event-stack');
    const modalAdd = document.getElementById('modal-add');
    const modalShare = document.getElementById('modal-share');
    const addForm = document.getElementById('form-add');
    const shareText = document.getElementById('share-text');
    const modalTitle = modalAdd.querySelector('h2');
    const submitBtn = addForm.querySelector('.btn-primary-form');
    const allDayToggle = document.getElementById('in-allday');
    const timeFields = document.querySelectorAll('.time-field');

    let editingId = null;

    function render() {
        console.log("Rendering Events:", events);
        stack.innerHTML = '';
        
        const filtered = currentFilter === 'ALL' ? events : events.filter(e => e.Club === currentFilter);
        
        if (filtered.length === 0) {
            stack.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; color: var(--text-dim); border: 1px dashed var(--glass-border); border-radius: 20px; background: rgba(255,255,255,0.02);">
                    <i class="fas fa-calendar-times" style="font-size: 2.5rem; margin-bottom: 15px; display: block; opacity: 0.3;"></i>
                    <p style="font-weight: 700; font-size: 1rem;">EMPTY HUB NODE</p>
                    <p style="font-size: 0.8rem; opacity: 0.7;">No events booked for ${currentFilter}.</p>
                </div>
            `;
            return;
        }

        // Sort by Date using the Resilient Helper
        const sorted = filtered.sort((a, b) => parseToDate(a.Date) - parseToDate(b.Date));

        const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

        sorted.forEach((e) => {
            try {
                const startDate = parseToDate(e.Date);
                if (isNaN(startDate.getTime())) return; 

                const endDate = e.EndDate ? parseToDate(e.EndDate) : startDate;
                
                const startDay = startDate.getDate();
                const startMonth = monthNames[startDate.getMonth()];
                
                const isMultiDay = e.EndDate && e.EndDate !== e.Date;
                const timeDisplay = e.AllDay ? "ALL DAY" : `${e.Time || '??:??'} ${e.EndTime ? '- ' + e.EndTime : ''}`;
                const dateDisplay = isMultiDay ? `${startDay} ${startMonth} - ${endDate.getDate() || '?'} ${monthNames[endDate.getMonth()] || '?'}` : `${startDay} ${startMonth}`;

                const card = document.createElement('div');
                card.className = 'event-card';
                card.setAttribute('data-club', e.Club);
                card.innerHTML = `
                    <div class="date-part">
                        <span class="day">${startDay}</span>
                        <span class="month">${startMonth}</span>
                    </div>
                    <div class="event-content">
                        <span class="club-tag">${e.Club}</span>
                        <h3>${e.Title}</h3>
                        <p class="meta">${e.Venue || 'TBC'} • ${isMultiDay ? dateDisplay + ' • ' : ''}${timeDisplay}</p>
                    </div>
                    <div class="action-row">
                        <button class="btn-icon btn-sync" title="Sync"><i class="fas fa-calendar-check"></i></button>
                        <button class="btn-icon btn-share" title="Broadcast"><i class="fas fa-bullhorn"></i></button>
                        <button class="btn-icon btn-edit" title="Edit"><i class="fas fa-edit"></i></button>
                        <button class="btn-icon btn-delete" title="Delete"><i class="fas fa-trash-alt"></i></button>
                    </div>
                `;

                // Edit
                card.querySelector('.btn-edit').onclick = () => {
                    editingId = e.id;
                    modalTitle.textContent = "EDIT HUB NODE";
                    submitBtn.textContent = "UPDATE NODE";
                    
                    document.getElementById('in-club').value = e.Club;
                    document.getElementById('in-title').value = e.Title;
                    document.getElementById('in-date').value = e.Date;
                    document.getElementById('in-time').value = e.Time || "";
                    document.getElementById('in-enddate').value = e.EndDate || e.Date;
                    document.getElementById('in-endtime').value = e.EndTime || "";
                    document.getElementById('in-allday').checked = e.AllDay;
                    document.getElementById('in-venue').value = e.Venue;
                    
                    timeFields.forEach(f => f.style.visibility = e.AllDay ? 'hidden' : 'visible');
                    modalAdd.style.display = 'flex';
                };

                // Delete
                card.querySelector('.btn-delete').onclick = () => {
                    if(confirm("Confirm removal?")) {
                        events = events.filter(item => item.id !== e.id);
                        save();
                        render();
                    }
                };

                // Broadcast
                card.querySelector('.btn-share').onclick = () => {
                    const titleEnc = encodeURIComponent(`[${e.Club}] ${e.Title}`);
                    const venueEnc = encodeURIComponent(e.Venue);
                    
                    const sDateRaw = e.Date.replace(/-/g, '');
                    const eDateRaw = (e.EndDate || e.Date).replace(/-/g, '');
                    const sTimeRaw = e.AllDay ? '000000' : (e.Time || '00:00').replace(/:/g, '') + '00';
                    const eTimeRaw = e.AllDay ? '235959' : (e.EndTime ? e.EndTime.replace(/:/g, '') + '00' : (parseInt(sTimeRaw.substring(0,2))+1).toString().padStart(2,'0') + sTimeRaw.substring(2));

                    const dateParam = `${sDateRaw}T${sTimeRaw}Z/${eDateRaw}T${eTimeRaw}Z`;

                    const gcalLink = `https://www.google.com/calendar/render?action=TEMPLATE&text=${titleEnc}&dates=${dateParam}&details=${venueEnc}&location=${venueEnc}`;
                    const outlookLink = `https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent&subject=${titleEnc}&startdt=${e.Date}${e.AllDay ? '' : 'T' + (e.Time || '00:00') + ':00' }Z&enddt=${e.EndDate || e.Date}${e.AllDay ? '' : 'T' + (e.EndTime || e.Time || '00:00') + ':00'}Z&body=${venueEnc}&location=${venueEnc}`;
                    
                    const displayDateB = e.EndDate && e.EndDate !== e.Date ? `${e.Date} to ${e.EndDate}` : e.Date;
                    const displayTimeB = e.AllDay ? "All Day" : `${e.Time || 'TBC'} to ${e.EndTime || 'End'}`;

                    const blurb = `🚀 *FAIE HUB ALERT: ${e.Club}*\n\n🔥 *${e.Title}*\n📅 Date: ${displayDateB}\n⏰ Time: ${displayTimeB}\n📍 Venue: ${e.Venue}\n\n🔗 *Sync to Google:* ${gcalLink}\n\n📅 *Sync to Outlook:* ${outlookLink}\n\nSynced via Faculty of Artificial Intelligence and Engineering.`;
                    
                    shareText.value = blurb;
                    modalShare.style.display = 'flex';
                    document.getElementById('do-whatsapp').onclick = () => {
                        window.open(`https://wa.me/?text=${encodeURIComponent(blurb)}`, '_blank');
                    };
                };

                // Sync (ICS)
                card.querySelector('.btn-sync').onclick = () => {
                    const ds = e.Date.replace(/-/g, '');
                    const ts = e.AllDay ? '000000' : (e.Time ? e.Time.replace(/:/g, '') + '00' : '000000');
                    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:[${e.Club}] ${e.Title}\nLOCATION:${e.Venue}\nDTSTART:${ds}T${ts}Z\nDTEND:${ds}T${ts}Z\nEND:VEVENT\nEND:VCALENDAR`;
                    const blob = new Blob([ics], { type: 'text/calendar' });
                    const link = document.createElement('a');
                    link.href = window.URL.createObjectURL(blob);
                    link.download = `Event_${e.id}.ics`;
                    link.click();
                };

                stack.appendChild(card);
            } catch (err) {
                console.error("Critical error in card loop:", err, e);
            }
        });
    }

    // Modal Controls
    document.getElementById('open-add').onclick = () => {
        editingId = null;
        modalTitle.textContent = "NEW HUB NODE";
        submitBtn.textContent = "SYNC TO HUB";
        addForm.reset();
        timeFields.forEach(f => f.style.visibility = 'visible');
        modalAdd.style.display = 'flex';
    };
    document.getElementById('close-add').onclick = () => modalAdd.style.display = 'none';
    document.getElementById('close-share').onclick = () => modalShare.style.display = 'none';

    allDayToggle.onchange = () => {
        timeFields.forEach(f => f.style.visibility = allDayToggle.checked ? 'hidden' : 'visible');
    };

    addForm.onsubmit = (e) => {
        e.preventDefault();
        const isAllDay = allDayToggle.checked;
        const entryData = {
            id: editingId || Date.now(),
            Club: document.getElementById('in-club').value,
            Title: document.getElementById('in-title').value,
            Date: document.getElementById('in-date').value,
            Time: isAllDay ? "" : document.getElementById('in-time').value,
            EndDate: document.getElementById('in-enddate').value || document.getElementById('in-date').value,
            EndTime: isAllDay ? "" : document.getElementById('in-endtime').value,
            AllDay: isAllDay,
            Venue: document.getElementById('in-venue').value
        };

        if (editingId) {
            const idx = events.findIndex(it => it.id === editingId);
            if(idx !== -1) events[idx] = entryData;
        } else {
            events.push(entryData);
        }

        save();
        modalAdd.style.display = 'none';
        
        // Forced reset to "ALL" so visibility is guaranteed
        currentFilter = 'ALL';
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('[data-club="ALL"]').classList.add('active');
        
        render();
    };

    // Filter Listeners
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-club');
            render();
        };
    });

    // Master Reset Button
    const resetBtn = document.getElementById('clear-data');
    if (resetBtn) {
        resetBtn.onclick = () => {
            if(confirm("Sumpah? Clear all events?")) {
                localStorage.removeItem('faie_events');
                location.reload();
            }
        };
    }

    render();
});
