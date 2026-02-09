// ===============================
// Analog Clock Class
// ===============================
class AnalogClock {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.radius = this.canvas.height / 2;
        this.ctx.translate(this.radius, this.radius);
        this.radius = this.radius * 0.90;
        setInterval(() => this.drawClock(), 1000);
    }

    drawClock() {
        this.drawFace(this.ctx, this.radius);
        this.drawNumbers(this.ctx, this.radius);
        this.drawTime(this.ctx, this.radius);
    }

    drawFace(ctx, radius) {
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, 2*Math.PI);
        ctx.fillStyle = '#27282b';
        ctx.fill();
        ctx.strokeStyle = '#00b894';
        ctx.lineWidth = radius*0.05;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0,0,radius*0.1,0,2*Math.PI);
        ctx.fillStyle = '#00b894';
        ctx.fill();
    }

    drawNumbers(ctx, radius) {
        ctx.font = radius*0.15 + "px arial";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        for(let num=1; num<=12; num++){
            let ang = num * Math.PI / 6;
            ctx.rotate(ang);
            ctx.translate(0, -radius*0.85);
            ctx.rotate(-ang);
            ctx.fillText(num.toString(), 0, 0);
            ctx.rotate(ang);
            ctx.translate(0, radius*0.85);
            ctx.rotate(-ang);
        }
    }

    drawTime(ctx, radius){
        const now = new Date();
        let hour = now.getHours();
        let minute = now.getMinutes();
        let second = now.getSeconds();
        hour = hour % 12;
        hour = (hour*Math.PI/6) + (minute*Math.PI/(6*60)) + (second*Math.PI/(360*60));
        this.drawHand(ctx, hour, radius*0.5, radius*0.07);
        let minuteAngle = (minute*Math.PI/30) + (second*Math.PI/(30*60));
        this.drawHand(ctx, minuteAngle, radius*0.8, radius*0.07);
        let secondAngle = (second*Math.PI/30);
        this.drawHand(ctx, secondAngle, radius*0.9, radius*0.02, '#00b894');
    }

    drawHand(ctx, pos, length, width, color='#00b894'){
        ctx.beginPath();
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.strokeStyle = color;
        ctx.moveTo(0,0);
        ctx.rotate(pos);
        ctx.lineTo(0, -length);
        ctx.stroke();
        ctx.rotate(-pos);
    }
}

// Initialize Analog Clock
const analogClock = new AnalogClock('analogClock');
// ===============================
// Usage Tracker Class (Persistent)
// ===============================
class UsageTracker {
    constructor(timeElement, dataElement) {
        this.timeElement = timeElement;
        this.dataElement = dataElement;

        // Load from localStorage or start from zero
        const saved = JSON.parse(localStorage.getItem('usageStats'));
        if (saved) {
            this.hoursOnline = saved.hours || 0;
            this.minutesOnline = saved.minutes || 0;
            this.secondsOnline = saved.seconds || 0;
            this.dataUsedBytes = saved.dataBytes || 0;
        } else {
            this.hoursOnline = 0;
            this.minutesOnline = 0;
            this.secondsOnline = 0;
            this.dataUsedBytes = 0;
        }

        this.active = true;

        this.startTracking();
        this.handleVisibility();
        this.updateDisplay();
    }

    startTracking() {
        this.interval = setInterval(() => {
            if (!this.active) return;
            this.incrementTime();
            this.updateDisplay();
            this.saveToLocalStorage(); // always save current state
        }, 1000);
    }

    incrementTime() {
        this.secondsOnline++;
        if (this.secondsOnline >= 60) {
            this.secondsOnline = 0;
            this.minutesOnline++;
        }
        if (this.minutesOnline >= 60) {
            this.minutesOnline = 0;
            this.hoursOnline++;
        }
    }

    handleVisibility() {
        document.addEventListener('visibilitychange', () => {
            this.active = !document.hidden;
        });
    }

    simulateDataUsage(bytes) {
        this.dataUsedBytes += bytes;
        this.updateDisplay();
        this.saveToLocalStorage(); // immediately save usage
    }

    updateDisplay() {
        this.timeElement.innerText = `${this.hoursOnline}h ${this.minutesOnline}m ${this.secondsOnline}s`;
        this.dataElement.innerText = `${(this.dataUsedBytes / 1024).toFixed(2)} KB`;
    }

    saveToLocalStorage() {
        localStorage.setItem(
            'usageStats',
            JSON.stringify({
                hours: this.hoursOnline,
                minutes: this.minutesOnline,
                seconds: this.secondsOnline,
                dataBytes: this.dataUsedBytes
            })
        );
    }

    getSessionStats() {
        return {
            hours: this.hoursOnline,
            minutes: this.minutesOnline,
            seconds: this.secondsOnline,
            dataKB: (this.dataUsedBytes / 1024).toFixed(2)
        };
    }
}

// ===============================
// Initialize Usage Tracker
// ===============================
const usageTracker = new UsageTracker(
    document.getElementById('centralTime'),
    document.getElementById('centralData')
);

// ===============================
// Simulate Data Usage for Demonstration
// ===============================
function simulateNetworkActivity() {
    const randomBytes = Math.floor(Math.random() * 2048); // 0-2 KB per second
    usageTracker.simulateDataUsage(randomBytes);
}
setInterval(simulateNetworkActivity, 1000);

// ===============================
// Left Panel Mirror Updates
// ===============================
const leftTimeDisplay = document.getElementById('timeOnline');
const leftDataDisplay = document.getElementById('dataUsed');

setInterval(() => {
    const stats = usageTracker.getSessionStats();
    leftTimeDisplay.innerText = `${stats.hours}h ${stats.minutes}m ${stats.seconds}s`;
    leftDataDisplay.innerText = `${stats.dataKB} KB`;
}, 1000);

// ===============================
// Advanced: Manual Data Measurement Hook
// ===============================
// You can call usageTracker.simulateDataUsage(bytes) whenever fetching API data
async function trackedFetch(url) {
    const response = await fetch(url);
    const blob = await response.clone().blob();
    usageTracker.simulateDataUsage(blob.size);
    return response.json();
}
// ==================== TIMER (Countdown) ====================
class CountdownTimer {
    constructor(displayId) {
        this.display = document.getElementById(displayId);
        this.totalSeconds = 0;
        this.remainingSeconds = 0;
        this.interval = null;
        this.running = false;
    }

    set(hours, minutes, seconds) {
        this.totalSeconds = hours*3600 + minutes*60 + seconds;
        this.remainingSeconds = this.totalSeconds;
        this.updateDisplay();
    }

    start() {
        if(this.running || this.remainingSeconds <= 0) return;
        this.running = true;
        this.interval = setInterval(() => {
            if(this.remainingSeconds <= 0){
                this.stop();
                alert("Timer Finished!");
                return;
            }
            this.remainingSeconds--;
            this.updateDisplay();
        }, 1000);
    }

    pause() {
        clearInterval(this.interval);
        this.running = false;
    }

    reset() {
        this.pause();
        this.remainingSeconds = this.totalSeconds;
        this.updateDisplay();
    }

    stop() {
        this.pause();
        this.remainingSeconds = 0;
        this.updateDisplay();
    }

    updateDisplay() {
        const h = Math.floor(this.remainingSeconds/3600);
        const m = Math.floor((this.remainingSeconds%3600)/60);
        const s = this.remainingSeconds%60;
        this.display.innerText = `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    }
}

// ==================== STOPWATCH ====================
class Stopwatch {
    constructor(displayId, lapContainerId) {
        this.display = document.getElementById(displayId);
        this.lapContainer = document.getElementById(lapContainerId);
        this.seconds = 0;
        this.interval = null;
        this.running = false;
        this.laps = [];
    }

    start() {
        if(this.running) return;
        this.running = true;
        this.interval = setInterval(() => {
            this.seconds++;
            this.updateDisplay();
        }, 1000);
    }

    pause() {
        clearInterval(this.interval);
        this.running = false;
    }

    reset() {
        this.pause();
        this.seconds = 0;
        this.laps = [];
        this.lapContainer.innerHTML = '';
        this.updateDisplay();
    }

    lap() {
        this.laps.push(this.seconds);
        const h = Math.floor(this.seconds / 3600);
        const m = Math.floor((this.seconds % 3600) / 60);
        const s = this.seconds % 60;
        const lapTime = `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
        const p = document.createElement('p');
        p.innerText = `Lap ${this.laps.length}: ${lapTime}`;
        this.lapContainer.appendChild(p);
    }

    updateDisplay() {
        const h = Math.floor(this.seconds / 3600);
        const m = Math.floor((this.seconds % 3600) / 60);
        const s = this.seconds % 60;
        this.display.innerText = `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    }
}

// ==================== Initialize Timer & Stopwatch ====================
const countdownTimer = new CountdownTimer('timerDisplay');
document.getElementById('startTimer').addEventListener('click', () => {
    const h = parseInt(document.getElementById('timerHours').value) || 0;
    const m = parseInt(document.getElementById('timerMinutes').value) || 0;
    const s = parseInt(document.getElementById('timerSeconds').value) || 0;
    countdownTimer.set(h, m, s);
    countdownTimer.start();
});
document.getElementById('pauseTimer').addEventListener('click', () => countdownTimer.pause());
document.getElementById('resetTimer').addEventListener('click', () => countdownTimer.reset());

const stopwatch = new Stopwatch('stopwatchDisplay', 'lapContainer');
document.getElementById('startStopwatch').addEventListener('click', () => stopwatch.start());
document.getElementById('pauseStopwatch').addEventListener('click', () => stopwatch.pause());
document.getElementById('resetStopwatch').addEventListener('click', () => stopwatch.reset());
document.getElementById('lapStopwatch').addEventListener('click', () => stopwatch.lap());
class AlarmSystem {
    constructor(audioId, listContainerId) {
        this.alarms = [];
        this.audio = document.getElementById(audioId);
        this.listContainer = document.getElementById(listContainerId);
        this.checkInterval = setInterval(() => this.checkAlarms(), 1000);
    }

    addAlarm(time, label="") {
        const id = Date.now();
        this.alarms.push({id, time, label});
        this.renderAlarms();
    }

    removeAlarm(id) {
        this.alarms = this.alarms.filter(a => a.id !== id);
        this.renderAlarms();
    }

    renderAlarms() {
        this.listContainer.innerHTML = '';
        this.alarms.forEach(alarm => {
            const div = document.createElement('div');
            div.className = 'alarm-item';
            div.innerHTML = `<span>${alarm.time} ${alarm.label}</span> 
                             <button onclick="alarmSystem.removeAlarm(${alarm.id})">Delete</button>`;
            this.listContainer.appendChild(div);
        });
    }

    checkAlarms() {
        const now = new Date();
        const currentTime = now.toTimeString().slice(0,5); // HH:MM
        this.alarms.forEach(alarm => {
            if(alarm.time === currentTime){
                this.audio.play();
                alert(`Alarm! ${alarm.label}`);
                this.removeAlarm(alarm.id); // remove after triggered
            }
        });
    }
}

// Initialize
const alarmSystem = new AlarmSystem('alarmAudio','alarmList');

document.getElementById('addAlarm').addEventListener('click', () => {
    const time = document.getElementById('alarmTime').value;
    const label = document.getElementById('alarmLabel').value || "";
    if(!time) return alert("Please select a valid time.");
    alarmSystem.addAlarm(time,label);
});
class NotesSystem {
    constructor(listContainerId) {
        this.notes = []; // {id, title, content, dateKey?}
        this.listContainer = document.getElementById(listContainerId);
    }

    addNote(title, content, dateKey = null) {
        if(!title || !content) return;
        const id = Date.now();
        this.notes.push({id, title, content, dateKey});
        this.renderNotes();
    }

    removeNote(id) {
        this.notes = this.notes.filter(n => n.id !== id);
        this.renderNotes();
    }

    renderNotes(filterDateKey = null) {
        this.listContainer.innerHTML = '';
        const filteredNotes = filterDateKey 
            ? this.notes.filter(n => n.dateKey === filterDateKey) 
            : this.notes;

        filteredNotes.forEach(note => {
            const div = document.createElement('div');
            div.className = 'note-card';
            div.innerHTML = `
                <div>
                  <h4>${note.title}</h4>
                  <p>${note.content}</p>
                </div>
                <button onclick="notesSystem.removeNote(${note.id})">Delete</button>
            `;
            this.listContainer.appendChild(div);
        });
    }
}

// Initialize Notes System
const notesSystem = new NotesSystem('notesList');

document.getElementById('addNote').addEventListener('click', () => {
    const title = document.getElementById('noteTitle').value;
    const content = document.getElementById('noteContent').value;
    notesSystem.addNote(title, content);
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
});

// ===========================
// Optional: Link notes to calendar
// ===========================
function addCalendarNote(dateKey) {
    const title = prompt("Note Title:");
    if(title === null) return;
    const content = prompt("Note Content:");
    if(content === null) return;
    notesSystem.addNote(title, content, dateKey);
}
// Dummy data for demonstration
const reportData = {
    labels: ['Time Online', 'Data Usage', 'Timer', 'Stopwatch', 'Alarms', 'Notes'],
    datasets: [{
        label: 'Activity Metrics',
        data: [0, 0, 0, 0, 0, 0], // dynamically update later
        backgroundColor: [
            '#00b894',
            '#fdcb6e',
            '#0984e3',
            '#6c5ce7',
            '#d63031',
            '#e84393'
        ],
        borderRadius: 10
    }]
};

const ctx = document.getElementById('reportChart').getContext('2d');
const reportChart = new Chart(ctx, {
    type: 'bar',
    data: reportData,
    options: {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: true }
        },
        scales: {
            y: { beginAtZero: true }
        }
    }
});

// Generate report button functionality
document.getElementById('generateReport').addEventListener('click', () => {
    // Update chart with actual dashboard data
    reportChart.data.datasets[0].data = [
        convertTimeToMinutes(document.getElementById('timeOnline').innerText),
        parseFloat(document.getElementById('dataUsed').innerText), 
        getTimerUsage(), 
        getStopwatchUsage(), 
        alarmSystem.alarms.length,
        notesSystem.notes.length
    ];
    reportChart.update();
});

// Export as PDF (simple browser-based)
document.getElementById('exportReport').addEventListener('click', () => {
    const reportCanvas = document.getElementById('reportChart');
    const link = document.createElement('a');
    link.download = 'activity-report.png';
    link.href = reportCanvas.toDataURL('image/png', 1.0);
    link.click();
});

// Helper functions
function convertTimeToMinutes(timeStr) {
    // e.g., "2h 30m 10s"
    const h = parseInt(timeStr.match(/(\d+)h/)?.[1] || 0);
    const m = parseInt(timeStr.match(/(\d+)m/)?.[1] || 0);
    const s = parseInt(timeStr.match(/(\d+)s/)?.[1] || 0);
    return h*60 + m + s/60;
}

function getTimerUsage() {
    // Placeholder: return minutes used on timer
    return 45;
}

function getStopwatchUsage() {
    // Placeholder: return minutes on stopwatch
    return 30;
}
document.getElementById('generateReportLeft').addEventListener('click', () => {
    // Update chart with latest data
    reportChart.data.datasets[0].data = [
        convertTimeToMinutes(document.getElementById('timeOnline').innerText),
        parseFloat(document.getElementById('dataUsed').innerText),
        getTimerUsage(),
        getStopwatchUsage(),
        alarmSystem.alarms.length,
        notesSystem.notes.length
    ];
    reportChart.update();

    // Optional: show a small notification
    alert("Report updated! Check the right panel.");
});

// Generate Report Button
document.getElementById("generateReportLeft").addEventListener("click", () => {
  alert("Generating activity report..."); // replace with actual report generation logic
  // Example: generateReport(); <-- your function here
});

// Download PDF Button
document.getElementById("downloadPDFLeft").addEventListener("click", () => {
  alert("Downloading report as PDF..."); // replace with actual PDF export logic
  // Example: exportReportPDF(); <-- your function here
});
// Reuse the same report chart canvas as right panel
const reportChartCanvas = document.getElementById("reportChart");

// GENERATE REPORT LEFT
document.getElementById("generateReportLeft").addEventListener("click", () => {
  generateReport(); // same function used for right panel
  alert("Report generated!"); // optional feedback
});

// Generate Report Button
document.getElementById("generateReportLeft").addEventListener("click", () => {
  generateReport(); // use same function as right panel
  alert("Report generated!");
});

// Download PDF Button
document.getElementById("downloadPDFLeft").addEventListener("click", () => {
  const canvas = document.getElementById("reportChart");
  if (!canvas) return;

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF('landscape', 'pt', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pageWidth - 40;
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  pdf.addImage(imgData, 'PNG', 20, 40, pdfWidth, pdfHeight);
  pdf.save("ActivityReport.pdf");
});
// ====== ANALOG CLOCK ======
function drawAnalogClock() {
  const canvas = document.getElementById("analogClock");
  const ctx = canvas.getContext("2d");
  const radius = canvas.height / 2;
  ctx.translate(radius, radius);
  setInterval(() => {
    ctx.clearRect(-radius, -radius, canvas.width, canvas.height);
    const now = new Date();
    drawClockFace(ctx, radius);
    drawClockHands(ctx, radius, now);
  }, 1000);
}

function drawClockFace(ctx, radius) {
  // draw circle
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, 2*Math.PI);
  ctx.fillStyle = "#1b1c1f";
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#00b894";
  ctx.stroke();
  // draw numbers
  ctx.fillStyle = "#00b894";
  ctx.font = radius*0.15 + "px Arial";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  for (let num=1; num<=12; num++){
    const ang = num*Math.PI/6;
    ctx.rotate(ang);
    ctx.translate(0, -radius*0.85);
    ctx.rotate(-ang);
    ctx.fillText(num.toString(), 0, 0);
    ctx.rotate(ang);
    ctx.translate(0, radius*0.85);
    ctx.rotate(-ang);
  }
}

function drawClockHands(ctx, radius, now) {
  let hour = now.getHours();
  let minute = now.getMinutes();
  let second = now.getSeconds();

  // Hour hand
  hour = hour%12;
  drawHand(ctx, (hour*Math.PI/6) + (minute*Math.PI/(6*60)) + (second*Math.PI/(360*60)), radius*0.5, 6);

  // Minute hand
  drawHand(ctx, (minute*Math.PI/30) + (second*Math.PI/(30*60)), radius*0.75, 4);

  // Second hand
  drawHand(ctx, second*Math.PI/30, radius*0.85, 2, "red");
}

function drawHand(ctx, pos, length, width, color="#00b894") {
  ctx.beginPath();
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.moveTo(0,0);
  ctx.rotate(pos);
  ctx.lineTo(0, -length);
  ctx.stroke();
  ctx.rotate(-pos);
}

// ====== TIMER ======
// Implement start, pause, reset functionality

// ====== STOPWATCH ======
// Implement start, pause, reset, lap functionality

// ====== ALARMS ======
// Implement add alarm, play audio when time matches

// ====== CALENDAR ======
// Generate month, allow notes/events

// ====== DATA MEASUREMENT ======
// Update #centralTime and #centralData in real-time

// ====== REPORT ======
// Generate chart and export PDF functionality
const calendarGrid = document.getElementById("calendarGrid");
const currentMonthYear = document.getElementById("currentMonthYear");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

const eventModal = document.getElementById("eventModal");
const eventTitleInput = document.getElementById("eventTitle");
const eventColorInput = document.getElementById("eventColor");
const saveEventBtn = document.getElementById("saveEvent");
const deleteEventBtn = document.getElementById("deleteEvent");
const closeModalBtn = document.getElementById("closeModal");

let currentDate = new Date();
let events = {}; // Store events as {"YYYY-MM-DD": [{title, color} ...] }
let selectedDay = null;

// Generate day names
const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
document.querySelector(".calendar-days").innerHTML = dayNames.map(d => `<div>${d}</div>`).join("");

// Render calendar
function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  currentMonthYear.textContent = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month+1, 0).getDate();

  calendarGrid.innerHTML = "";
  // Empty slots
  for(let i=0; i<firstDay; i++){
    const empty = document.createElement("div");
    calendarGrid.appendChild(empty);
  }

  for(let day=1; day<=lastDate; day++){
    const dayDiv = document.createElement("div");
    dayDiv.classList.add("calendar-day");
    const dateStr = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    dayDiv.dataset.date = dateStr;
    dayDiv.textContent = day;

    // Render events
    if(events[dateStr]){
      events[dateStr].forEach(ev=>{
        const evDiv = document.createElement("div");
        evDiv.classList.add("event");
        evDiv.style.backgroundColor = ev.color;
        evDiv.textContent = ev.title;
        dayDiv.appendChild(evDiv);
      });
    }

    // Click to open modal
    dayDiv.addEventListener("click", ()=>{
      selectedDay = dateStr;
      eventTitleInput.value = events[selectedDay]?.[0]?.title || "";
      eventColorInput.value = events[selectedDay]?.[0]?.color || "#00b894";
      eventModal.style.display = "flex";
    });

    calendarGrid.appendChild(dayDiv);
  }
}

// Month navigation
prevMonthBtn.addEventListener("click", ()=>{
  currentDate.setMonth(currentDate.getMonth()-1);
  renderCalendar();
});

nextMonthBtn.addEventListener("click", ()=>{
  currentDate.setMonth(currentDate.getMonth()+1);
  renderCalendar();
});

// Modal buttons
saveEventBtn.addEventListener("click", ()=>{
  if(!events[selectedDay]) events[selectedDay] = [];
  events[selectedDay][0] = { title: eventTitleInput.value, color: eventColorInput.value };
  renderCalendar();
  eventModal.style.display = "none";
});

deleteEventBtn.addEventListener("click", ()=>{
  if(events[selectedDay]){
    delete events[selectedDay];
  }
  renderCalendar();
  eventModal.style.display = "none";
});

closeModalBtn.addEventListener("click", ()=>{
  eventModal.style.display = "none";
});

renderCalendar();
const selectedDateDisplay = document.getElementById("selectedDateDisplay");
const calendarNoteTitle = document.getElementById("calendarNoteTitle");
const calendarNoteContent = document.getElementById("calendarNoteContent");
const addCalendarNoteBtn = document.getElementById("addCalendarNote");
const calendarNotesList = document.getElementById("calendarNotesList");

// Store notes per date
let calendarNotes = {}; // {"YYYY-MM-DD": [{title, content}]}

// Update notes list for selected day
function renderCalendarNotes(date) {
  selectedDateDisplay.textContent = date;
  calendarNotesList.innerHTML = "";
  if(calendarNotes[date]){
    calendarNotes[date].forEach((note, idx)=>{
      const noteDiv = document.createElement("div");
      noteDiv.classList.add("calendar-note-card");
      noteDiv.innerHTML = `
        <div>
          <h4>${note.title}</h4>
          <p>${note.content}</p>
        </div>
        <button onclick="deleteCalendarNote('${date}', ${idx})">Delete</button>
      `;
      calendarNotesList.appendChild(noteDiv);
    });
  }
}

// Delete note
function deleteCalendarNote(date, idx){
  calendarNotes[date].splice(idx,1);
  if(calendarNotes[date].length === 0) delete calendarNotes[date];
  renderCalendarNotes(date);
}

// Hook into calendar day click (modify previous calendar JS)
function openEventModalForDay(dayDiv){
  const dateStr = dayDiv.dataset.date;
  selectedDay = dateStr;

  // Open modal for event
  eventTitleInput.value = events[selectedDay]?.[0]?.title || "";
  eventColorInput.value = events[selectedDay]?.[0]?.color || "#00b894";
  eventModal.style.display = "flex";

  // Render notes for this day
  renderCalendarNotes(selectedDay);
}

// Add note button
addCalendarNoteBtn.addEventListener("click", ()=>{
  if(!calendarNotes[selectedDay]) calendarNotes[selectedDay] = [];
  calendarNotes[selectedDay].push({
    title: calendarNoteTitle.value,
    content: calendarNoteContent.value
  });
  calendarNoteTitle.value = "";
  calendarNoteContent.value = "";
  renderCalendarNotes(selectedDay);
});
const generateReportBtnLeft = document.getElementById("generateReportLeft");
const downloadPDFBtnLeft = document.getElementById("downloadPDFLeft");
const reportCanvasLeft = document.getElementById("reportCanvasLeft");
const ctxLeft = reportCanvasLeft.getContext("2d");

// Helper: draw text
function drawText(ctx, text, x, y, font="16px Arial", color="#00b894"){
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.fillText(text, x, y);
}

// Generate Report Function
function generateReportLeft(){
  // Clear canvas
  ctxLeft.clearRect(0,0,reportCanvasLeft.width, reportCanvasLeft.height);

  // Background
  ctxLeft.fillStyle = "#1b1c1f";
  ctxLeft.fillRect(0,0,reportCanvasLeft.width, reportCanvasLeft.height);

  // Draw header
  drawText(ctxLeft, "Online Activity Report", 20, 30, "18px Arial", "#00b894");

  // Time Online
  drawText(ctxLeft, `Time Online: ${document.getElementById("timeOnline").textContent}`, 20, 70);

  // Data Usage
  drawText(ctxLeft, `Data Used: ${document.getElementById("dataUsed").textContent}`, 20, 100);

  // Notes Summary
  let yOffset = 130;
  drawText(ctxLeft, "Notes:", 20, yOffset);
  yOffset += 20;
  if(Object.keys(calendarNotes).length === 0){
    drawText(ctxLeft, "No notes available", 40, yOffset, "14px Arial", "#ccc");
  } else {
    for(let date in calendarNotes){
      calendarNotes[date].forEach(note=>{
        drawText(ctxLeft, `${date}: ${note.title} - ${note.content}`, 40, yOffset, "14px Arial", "#ccc");
        yOffset += 20;
      });
    }
  }
}

// Download PDF Function using html2canvas + jsPDF
function downloadPDFLeft(){
  generateReportLeft(); // ensure canvas updated
  reportCanvasLeft.toBlob(function(blob){
    const pdf = new jsPDF("p","pt","a4");
    const imgData = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = function(){
      pdf.addImage(img, 'PNG', 20, 20, 550, 700);
      pdf.save("OnlineActivityReport.pdf");
      URL.revokeObjectURL(imgData);
    };
    img.src = imgData;
  });
}
window.addEventListener("load", () => {
  const canvas = document.getElementById("advancedClock");
  const ctx = canvas.getContext("2d");
  const radius = canvas.height / 2;
  ctx.translate(radius, radius); // Move origin to center

  const clockRadius = radius * 0.90; // For drawing

  function drawClock() {
    ctx.clearRect(-radius, -radius, radius * 2, radius * 2);
    drawFace();
    drawTicks();
    drawHands();
    requestAnimationFrame(drawClock); // smooth animation
  }

  // Draw the glowing face
  function drawFace() {
    ctx.beginPath();
    ctx.arc(0, 0, clockRadius, 0, 2 * Math.PI);
    const grad = ctx.createRadialGradient(0, 0, clockRadius * 0.9, 0, 0, clockRadius * 1.05);
    grad.addColorStop(0, "#1b1c1f");
    grad.addColorStop(0.5, "#00b894");
    grad.addColorStop(1, "#1b1c1f");
    ctx.fillStyle = grad;
    ctx.fill();

    // Glow border
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#00b894";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#00b894";
    ctx.stroke();
    ctx.shadowBlur = 0; // reset
  }

  // Draw hour/minute marks
  function drawTicks() {
    for (let num = 1; num <= 60; num++) {
      let ang = num * Math.PI / 30;
      let outer = clockRadius;
      let inner = num % 5 === 0 ? clockRadius - 20 : clockRadius - 10; // bigger hour ticks
      ctx.beginPath();
      ctx.moveTo(inner * Math.cos(ang), inner * Math.sin(ang));
      ctx.lineTo(outer * Math.cos(ang), outer * Math.sin(ang));
      ctx.lineWidth = num % 5 === 0 ? 4 : 2;
      ctx.strokeStyle = "#00b894";
      ctx.stroke();
    }
  }

  // Draw hour, minute, second hands
  function drawHands() {
    const now = new Date();
    let hour = now.getHours() % 12;
    let minute = now.getMinutes();
    let second = now.getSeconds() + now.getMilliseconds() / 1000; // smooth seconds

    // Hour
    let hourPos = (hour * Math.PI / 6) + (minute * Math.PI / (6*60)) + (second * Math.PI / (360*60));
    drawHand(hourPos, clockRadius * 0.5, 8, "#00b894");

    // Minute
    let minutePos = (minute * Math.PI / 30) + (second * Math.PI / (30*60));
    drawHand(minutePos, clockRadius * 0.75, 6, "#fff");

    // Second
    let secondPos = second * Math.PI / 30;
    drawHand(secondPos, clockRadius * 0.85, 3, "#ff4757");
  }

  function drawHand(pos, length, width, color) {
    ctx.beginPath();
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.moveTo(0, 0);
    ctx.rotate(pos);
    ctx.lineTo(0, -length);
    ctx.stroke();
    ctx.rotate(-pos);
  }

  drawClock(); // start animation
});
// ===============================
// PERSISTENCE USING LOCALSTORAGE
// ===============================

// Function to save all app data
function saveAppState() {
    const state = {
        events: events,
        calendarNotes: calendarNotes,
        alarms: alarmSystem.alarms,
        notes: notesSystem.notes,
        usageTracker: {
            hoursOnline: usageTracker.hoursOnline,
            minutesOnline: usageTracker.minutesOnline,
            secondsOnline: usageTracker.secondsOnline,
            dataUsedBytes: usageTracker.dataUsedBytes
        },
        timer: {
            totalSeconds: countdownTimer.totalSeconds,
            remainingSeconds: countdownTimer.remainingSeconds,
            running: countdownTimer.running
        },
        stopwatch: {
            seconds: stopwatch.seconds,
            running: stopwatch.running,
            laps: stopwatch.laps
        },
        currentDate: currentDate.toISOString() // month/year
    };
    localStorage.setItem('appState', JSON.stringify(state));
}

// Function to load all app data
function loadAppState() {
    const stateJSON = localStorage.getItem('appState');
    if(!stateJSON) return;
    const state = JSON.parse(stateJSON);

    // Restore calendar events
    events = state.events || {};
    calendarNotes = state.calendarNotes || {};

    // Restore alarms
    alarmSystem.alarms = state.alarms || [];
    alarmSystem.renderAlarms();

    // Restore notes
    notesSystem.notes = state.notes || [];
    notesSystem.renderNotes();

    // Restore usage tracker
    if(state.usageTracker){
        usageTracker.hoursOnline = state.usageTracker.hoursOnline || 0;
        usageTracker.minutesOnline = state.usageTracker.minutesOnline || 0;
        usageTracker.secondsOnline = state.usageTracker.secondsOnline || 0;
        usageTracker.dataUsedBytes = state.usageTracker.dataUsedBytes || 0;
        usageTracker.updateDisplay();
    }

    // Restore timer
    if(state.timer){
        countdownTimer.totalSeconds = state.timer.totalSeconds || 0;
        countdownTimer.remainingSeconds = state.timer.remainingSeconds || 0;
        countdownTimer.running = state.timer.running || false;
        countdownTimer.updateDisplay();
        if(countdownTimer.running) countdownTimer.start();
    }

    // Restore stopwatch
    if(state.stopwatch){
        stopwatch.seconds = state.stopwatch.seconds || 0;
        stopwatch.running = state.stopwatch.running || false;
        stopwatch.laps = state.stopwatch.laps || [];
        stopwatch.lapContainer.innerHTML = '';
        stopwatch.laps.forEach((lapSec, idx)=>{
            const h = Math.floor(lapSec/3600);
            const m = Math.floor((lapSec%3600)/60);
            const s = lapSec%60;
            const p = document.createElement('p');
            p.innerText = `Lap ${idx+1}: ${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
            stopwatch.lapContainer.appendChild(p);
        });
        stopwatch.updateDisplay();
        if(stopwatch.running) stopwatch.start();
    }

    // Restore current calendar month/year
    if(state.currentDate){
        currentDate = new Date(state.currentDate);
    }

    // Re-render calendar
    renderCalendar();
}

// Load state on page load
window.addEventListener('load', () => {
    loadAppState();
});

// Save state on window unload
window.addEventListener('beforeunload', () => {
    saveAppState();
});

// Optional: also save state every minute automatically
setInterval(saveAppState, 60000);
// Example: Save an event
function saveEventToBackend(date, event){
    fetch("http://127.0.0.1:5000/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({type: "events", date: date, item: event})
    })
    .then(res => res.json())
    .then(data => {
        console.log("Saved!", data);
    });
}

// Example: Load all data on page load
fetch("http://127.0.0.1:5000/api/data")
.then(res => res.json())
.then(data => {
    console.log("Loaded from backend:", data);
    // Here you can populate your calendar, tasks, alarms, notes
});
let dataStore = {}; // will hold everything

// Load data from backend on page load
async function loadData() {
    const res = await fetch("/api/data");
    dataStore = await res.json();

    // Restore all parts of your app
    if(dataStore.events) events = dataStore.events;
    if(dataStore.tasks) renderTasks(dataStore.tasks);
    if(dataStore.alarms) renderAlarms(dataStore.alarms);
    if(dataStore.notes) renderNotes(dataStore.notes);
    if(dataStore.stopwatch) restoreStopwatch(dataStore.stopwatch);
    if(dataStore.timer) restoreTimer(dataStore.timer);

    renderCalendar();
}
window.addEventListener("load", loadData);

// Save data to backend
async function saveData() {
    // Update dataStore from your current app state
    dataStore.events = events;
    dataStore.tasks = getTasks();        // your function
    dataStore.alarms = alarmSystem.alarms;
    dataStore.notes = notesSystem.notes;
    dataStore.stopwatch = {seconds: stopwatch.seconds, laps: stopwatch.laps};
    dataStore.timer = {remaining: countdownTimer.remainingSeconds};

    await fetch("/api/save", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(dataStore)
    });
}

// Example: when user saves an event
saveEventBtn.addEventListener("click", async () => {
    if(!events[selectedDay]) events[selectedDay] = [];
    events[selectedDay][0] = { title: eventTitleInput.value, color: eventColorInput.value };
    renderCalendar();
    eventModal.style.display = "none";
    await saveData(); // persist to backend
});
const iframe = document.getElementById("measurementFrame");

// Listen for messages from iframe
window.addEventListener("message", (event) => {
  if (event.data.iframeHeight) {
    iframe.style.height = event.data.iframeHeight + "px";
  }
});
