// 🔹 1. Firebase Config 
  const firebaseConfig = {
    apiKey: "AIzaSyDSMimil6I0yIYBDmDfOnDrMhMUpS_OajQ",
  authDomain: "siwat-56be2.firebaseapp.com",
  databaseURL: "https://siwat-56be2-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "siwat-56be2",
  storageBucket: "siwat-56be2.firebasestorage.app",
  messagingSenderId: "417317168327",
  appId: "1:417317168327:web:77888a816802d0c6c48ae2"

  };
  firebase.initializeApp(firebaseConfig);
  const auth = firebase.auth();
  const db = firebase.database();

  // 🔹 2. Login Function
  function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    auth.signInWithEmailAndPassword(email, password)
      .then(() => {
        document.getElementById("login-screen").style.display = "none";
      })
      .catch(() => {
        document.getElementById("login-error").classList.remove("hidden");
      });
  }
// Register function
 function register() { const email = document.getElementById("register-email").value; const password = document.getElementById("register-password").value; auth.createUserWithEmailAndPassword(email, password) .then(() => { document.getElementById("register-success").classList.remove("hidden"); document.getElementById("register-error").classList.add("hidden"); }) .catch(error => { document.getElementById("register-error").innerText = error.message; document.getElementById("register-error").classList.remove("hidden"); }); } 
 // 2. Switch Screens 
 function showRegister() { document.getElementById("login-screen").classList.add("hidden"); document.getElementById("register-screen").classList.remove("hidden"); } function showLogin() { document.getElementById("register-screen").classList.add("hidden"); document.getElementById("login-screen").classList.remove("hidden"); } function logout() { auth.signOut() .then(() => { 
  // Hide dashboard after logout
   document.getElementById("dashboard").style.display = "flex"; document.getElementById("email").value = ""; document.getElementById("password").value = ""; 
   // Show login screen again
    document.getElementById("login-screen").style.display = "flex"; }) .catch((error) => { console.error("Logout error:", error.message); }); }

    // ===== 3D Tilt on hover (for .tilt containers) =====
    (function initTilt() {
      const MAX_TILT = 8; // degrees
      const tiltEls = document.querySelectorAll('.tilt');

      tiltEls.forEach(el => {
        el.addEventListener('mousemove', (e) => {
          const rect = el.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const px = x / rect.width;
          const py = y / rect.height;
          const rx = (py - 0.5) * (MAX_TILT * 0);  // keep flat (visual style)
          const ry = (0.5 - px) * (MAX_TILT * 0);
          el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        });

        el.addEventListener('mouseleave', () => {
          el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
        });
      });
    })();

    // ====== Ring Meter Helpers ======
    function pct(value, min, max){
      const p = (value - min) / (max - min);
      return Math.min(1, Math.max(0, p));
    }
    function setRing(el, value, min, max, thresholds){
      const angle = pct(value, min, max) * 360;
      el.style.setProperty('--val', angle + 'deg');

      el.classList.remove('good','warn','bad');
      const { warnLow, warnHigh, badLow, badHigh } = thresholds;
      let state = 'good';
      if (value < badLow || value > badHigh) state = 'bad';
      else if (value < warnLow || value > warnHigh) state = 'warn';
      el.classList.add(state);
    }
    function updateMeters(phValue, tdsValue, turbidityValue, tempValue){
      document.getElementById('meter-ph-value').textContent = phValue;
      document.getElementById('meter-tds-value').textContent = tdsValue;
      document.getElementById('meter-turbidity-value').textContent = turbidityValue;
      document.getElementById('meter-temp-value').textContent = tempValue;

      setRing(
        document.getElementById('meter-ph'),
        +phValue, 0, 14,
        { warnLow: 6.5, warnHigh: 8.5, badLow: 6.0, badHigh: 9.0 }
      );
      setRing(
        document.getElementById('meter-tds'),
        +tdsValue, 0, 500,
        { warnLow: 50, warnHigh: 250, badLow: 30, badHigh: 300 }
      );
      setRing(
        document.getElementById('meter-turbidity'),
        +turbidityValue, 0, 10,
        { warnLow: 0, warnHigh: 5, badLow: 0, badHigh: 6 }
      );
      setRing(
        document.getElementById('meter-temp'),
        +tempValue, 0, 50,
        { warnLow: 15, warnHigh: 25, badLow: 12, badHigh: 30 }
      );
    }

    // ===== Chart.js Setup =====
    const chartCanvas = document.getElementById('historyChart');
    const historyChart = new Chart(chartCanvas, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          { label: 'pH', borderColor: '#3b82f6', fill: false, data: [] },
          { label: 'TDS', borderColor: '#10b981', fill: false, data: [] },
          { label: 'Turbidity', borderColor: '#f59e0b', fill: false, data: [] },
          { label: 'Temp', borderColor: '#ef4444', fill: false, data: [] },
        ]
      }
    });

    function updateChart(ph, tds, turbidity, temp) {
      const time = new Date().toLocaleTimeString();
      historyChart.data.labels.push(time);
      historyChart.data.datasets[0].data.push(ph);
      historyChart.data.datasets[1].data.push(tds);
      historyChart.data.datasets[2].data.push(turbidity);
      historyChart.data.datasets[3].data.push(temp);
      if (historyChart.data.labels.length > 20) {
        historyChart.data.labels.shift();
        historyChart.data.datasets.forEach(ds => ds.data.shift());
      }
      historyChart.update();
    }

  // ===== Alerts (glass-styled) =====
  function checkAlerts(ph, tds, turbidity, temp) {
    const alertsContainer = document.getElementById('alerts-container');
    alertsContainer.innerHTML = '';

    const alerts = [];

    // pH
    if (ph < 6.5) {
      alerts.push({ type: 'danger', message: `Low pH Alert (${ph}): Water is too acidic. Consider adding alkaline substances.` , icon: 'exclamation-triangle' });
    } else if (ph > 8.5) {
      alerts.push({ type: 'danger', message: `High pH Alert (${ph}): Water is too alkaline. Consider adding acidic substances.` , icon: 'exclamation-triangle' });
    }

    // TDS
    if (tds > 300) {
      alerts.push({ type: 'warning', message: `High TDS Alert (${tds}ppm): Total dissolved solids are elevated. Consider filtration.` , icon: 'flask' });
    } else if (tds < 50) {
      alerts.push({ type: 'info', message: `Low TDS Alert (${tds}ppm): Water may be too pure for some applications.` , icon: 'flask' });
    }

    // Turbidity
    if (turbidity > 5) {
      alerts.push({ type: 'danger', message: `High Turbidity Alert (${turbidity}NTU): Water is very cloudy. Check for contamination.` , icon: 'cloud' });
    }

    // Temperature
    if (temp > 25) {
      alerts.push({ type: 'warning', message: `High Temperature Alert (${temp}°C): Water is warmer than recommended.` , icon: 'thermometer-half' });
    } else if (temp < 15) {
      alerts.push({ type: 'warning', message: `Low Temperature Alert (${temp}°C): Water is colder than recommended.` , icon: 'thermometer-half' });
    }

    // No alerts
    if (alerts.length === 0) {
      const normalAlert = { type: 'success', message: 'All water quality parameters are within optimal ranges.', icon: 'check-circle' };
      alerts.push(normalAlert);
    }

    // Render
    alerts.forEach(alert => {
      const div = document.createElement('div');
      let colorClasses = '';
      switch(alert.type) {
        case 'danger': colorClasses = 'bg-rose-100/50 text-rose-900 border-rose-300/60'; break;
        case 'warning': colorClasses = 'bg-amber-100/50 text-amber-900 border-amber-300/60'; break;
        case 'info': colorClasses = 'bg-sky-100/50 text-sky-900 border-sky-300/60'; break;
        case 'success': colorClasses = 'bg-emerald-100/50 text-emerald-900 border-emerald-300/60'; break;
      }
      div.className = `alert p-4 border ${colorClasses} flex items-start`;
      div.innerHTML = `
        <div class="mr-3 mt-1">
          <i class="fas fa-${alert.icon}"></i>
        </div>
        <div class="flex-1">
          ${alert.message}
        </div>
      `;
      alertsContainer.appendChild(div);
    });
  }

    // ===== Real-time data updates (Firebase) =====
    function updateSensorDataRealtime() {
  auth.onAuthStateChanged(user => {
    if (user) {
      db.ref("sensor_data").limitToLast(1).on("value", snapshot => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const lastKey = Object.keys(data)[0];   // get latest timestamp
          const { ph, tds, turbidity, temp } = data[lastKey];

          // Update meters
          updateMeters(ph, tds, turbidity, temp);

          // Convert timestamp to readable time
          const timeString = new Date(lastKey * 1000).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          });
           document.getElementById("phValue").textContent = ph.toFixed(2);
          document.getElementById("tdsValue").textContent = tds.toFixed(3);
          document.getElementById("turbidityValue").textContent = turbidity.toFixed(2);
          document.getElementById("tempValue").textContent = temp.toFixed(1);

          document.getElementById('last-update').textContent = timeString;
          document.getElementById('system-check').textContent = `Today, ${timeString}`;
          document.querySelector('.ph-update').textContent = timeString;
          document.querySelector('.tds-update').textContent = timeString;
          document.querySelector('.turbidity-update').textContent = timeString;
          document.querySelector('.temp-update').textContent = timeString;

          // Alerts & chart
          checkAlerts(ph, tds, turbidity, temp);
          updateChart(ph, tds, turbidity, temp);
        }
      });
    }
  });
}

    // ===== Theme Toggle =====
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
      });
    }

    // Check for saved theme preference
    if (localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }

    // ===== Init =====
    document.addEventListener('DOMContentLoaded', () => {
      updateSensorDataRealtime();
    });