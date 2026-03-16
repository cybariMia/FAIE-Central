# 🛠️ FAIE Club Sync Admin Guide

This guide explains how you (the VP1) and other club leaders (ENGSOC, IEEE, etc.) can manage the centralized schedule without touching the code.

## 1. The "Master FAIE Hub" (Google Sheets)
The website is powered by a **Master Engineering Spreadsheet**.

### Recommended Sheet Structure:
Create a Google Sheet with these exact headers:
1. `Club`: (Dropdown: IEEE, ENGSOC, EWB, IEM, CYBERTRON)
2. `Title`: Name of the event.
3. `Date`: Format `DD/MM` (e.g., `18/10`).
4. `Time`: (e.g., `2:00 PM`).
5. `Venue`: (e.g., `Lab 4` or `FIST Atrium`).
6. `Description`: One-liner for the calendar and broadcast.

---

## 2. Setting Up the "Editor Side"
Since you don't like manual entry, here is the **Golden Rule** for FAIE:

### Use a Google Form!
1. **Create a Google Form**: With fields matching the headers above.
2. **Share it with VPs/Secretaries**: Send the Form link to the leaders of IEEE, IEM, etc.
3. **Automate**: Link the Google Form to your Master Sheet. 
   - Now, when any club leader wants to add an event, they just fill the Form. 
   - **Result**: The website updates instantly. No "tarikh serabut" and no one has to look at the messy spreadsheet!

---

## 3. Connecting to the Web
Once your sheet is ready:
1. Go to **File > Share > Publish to Web**.
2. Select **Link**, change "Entire Document" to your specific tab, and change "Web Page" to **CSV**.
3. Copy the link and paste it into `script.js` as the `FAIE_DATA_CSV` constant.

---

## 4. Broadcast Workflow
When it's time to notify people:
1. Open the [FAIE Club Sync Dashboard](index.html).
2. Find the upcoming event.
3. Click the **Share Icon** (<i class="fas fa-share-nodes"></i>).
4. Click **"Send Directly to WhatsApp"**.
5. Select your target groups and send. **Zero typing required.**

---

*Maintained by the FAIE Engineering Faculty (VP1 Hub).*
