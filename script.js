document.addEventListener("DOMContentLoaded", function () {
  const cake = document.querySelector(".cake");
  const candleCountDisplay = document.getElementById("candleCount");
  let candles = [];
  let audioContext;
  let analyser;
  let microphone;
  let audio = new Audio('Recording (7).mp3');
    

  function updateCandleCount() {
    const activeCandles = candles.filter(
      (candle) => !candle.classList.contains("out")
    ).length;
    candleCountDisplay.textContent = activeCandles;
  }

  function addCandle(left, top) {
    const candle = document.createElement("div");
    candle.className = "candle";
    candle.style.left = left + "px";
    candle.style.top = top + "px";

    const flame = document.createElement("div");
    flame.className = "flame";
    candle.appendChild(flame);

    cake.appendChild(candle);
    candles.push(candle);
    updateCandleCount();
  }

  cake.addEventListener("click", function (event) {
    const rect = cake.getBoundingClientRect();
    const left = event.clientX - rect.left;
    const top = event.clientY - rect.top;
    addCandle(left, top);
  });

  function isBlowing() {
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      sum += dataArray[i];
    }
    let average = sum / bufferLength;

    return average > 30; //ETO CHANGEEEEEE
  }

  function blowOutCandles() {
    let blownOut = 0;

    // Only check for blowing if there are candles and at least one is not blown out
    if (candles.length > 0 && candles.some((candle) => !candle.classList.contains("out"))) {
      if (isBlowing()) {
        candles.forEach((candle) => {
          if (!candle.classList.contains("out") && Math.random() > 0.5) {
            candle.classList.add("out");
            blownOut++;
          }
        });
      }

      if (blownOut > 0) {
        updateCandleCount();
      }

      // If all candles are blown out, trigger confetti after a small delay
      if (candles.every((candle) => candle.classList.contains("out"))) {
        setTimeout(function() {
          triggerConfetti();
          endlessConfetti(); // Start the endless confetti
        }, 200);
        audio.play();
      }
    }
  }



  if (navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(function (stream) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);
        microphone.connect(analyser);
        analyser.fftSize = 256;
        setInterval(blowOutCandles, 200);
      })
      .catch(function (err) {
        console.log("Unable to access microphone: " + err);
      });
  } else {
    console.log("getUserMedia not supported on your browser!");
  }
});

function triggerConfetti() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 }
  });
}

function endlessConfetti() {
  setInterval(function() {
    confetti({
      particleCount: 200,
      spread: 90,
      origin: { y: 0 }
    });
  }, 1000);
}
document.querySelectorAll('a[href]').forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      // Only fade if it's not an anchor link or javascript:void
      if (href && !href.startsWith('#') && !href.startsWith('javascript')) {
        e.preventDefault();
        document.body.classList.add('fade-out');
        setTimeout(() => {
          window.location.href = href;
        }, 600); // Match the CSS transition duration
      }
    });
  });

/* --------------------------------------------------
   Floating heart background - centralized initializer
   Will automatically run on pages that include a <div id="canvas-container"></div>
   and have Three.js (THREE) loaded in the page.
   -------------------------------------------------- */
function initFloatingHearts(options = {}){
  if (typeof THREE === 'undefined') return; // require three.js
  const container = document.getElementById('canvas-container');
  if (!container) return;

  // Avoid initializing twice
  if (container.__heartsInitialized) return;
  container.__heartsInitialized = true;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  const x = 0, y = 0;
  const heartShape = new THREE.Shape();
  heartShape.moveTo(x + 0.5, y + 0.5);
  heartShape.bezierCurveTo(x + 0.5, y + 0.5, x + 1, y, x, y);
  heartShape.bezierCurveTo(x - 1, y, x - 1, y + 1.5, x - 1, y + 1.5);
  heartShape.bezierCurveTo(x - 1, y + 2.5, x + 0.5, y + 3.5, x + 0.5, y + 3.5);
  heartShape.bezierCurveTo(x + 0.5, y + 3.5, x + 2, y + 2.5, x + 2, y + 1.5);
  heartShape.bezierCurveTo(x + 2, y + 1.5, x + 2, y, x + 1, y);
  heartShape.bezierCurveTo(x + 0.5, y, x + 0.5, y + 0.5, x + 0.5, y + 0.5);

  const extrudeSettings = { depth: 0.5, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.2, bevelThickness: 0.3 };
  const heartGeometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);

  const hearts = [];
  const colors = options.colors || [0xff6b6b,0xff8e8e,0xffb3b3,0xffd8d8,0xff9e9e,0xffc1c1,0xff6b8e,0xff8eb3];
  const count = options.count || 25;

  for (let i = 0; i < count; i++) {
    const material = new THREE.MeshPhongMaterial({ color: colors[Math.floor(Math.random() * colors.length)], emissive: 0xff0000, emissiveIntensity: 0.1, shininess: 100, transparent: true, opacity: 0.9 });
    const heart = new THREE.Mesh(heartGeometry, material);
    heart.position.x = (Math.random() - 0.5) * 50;
    heart.position.y = (Math.random() - 0.5) * 50;
    heart.position.z = (Math.random() - 0.5) * 50;
    const scale = Math.random() * 0.8 + 0.5;
    heart.scale.set(scale, scale, scale);
    heart.rotation.x = Math.random() * Math.PI;
    heart.rotation.y = Math.random() * Math.PI;
    heart.userData = { speedX: Math.random() * 0.02 - 0.01, speedY: Math.random() * 0.02 - 0.01, speedZ: Math.random() * 0.02 - 0.01, rotationSpeedX: Math.random() * 0.01, rotationSpeedY: Math.random() * 0.01, originalX: heart.position.x, originalY: heart.position.y, originalZ: heart.position.z, floatDistance: 2 + Math.random() * 3 };
    scene.add(heart);
    hearts.push(heart);
  }

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8); directionalLight.position.set(1,1,1); scene.add(directionalLight);

  function animate(){
    requestAnimationFrame(animate);
    const time = Date.now() * 0.001;
    hearts.forEach(heart => {
      heart.position.x = heart.userData.originalX + Math.sin(time * heart.userData.speedX * 10) * heart.userData.floatDistance;
      heart.position.y = heart.userData.originalY + Math.sin(time * heart.userData.speedY * 10) * heart.userData.floatDistance;
      heart.position.z = heart.userData.originalZ + Math.sin(time * heart.userData.speedZ * 10) * heart.userData.floatDistance;
      heart.rotation.x += heart.userData.rotationSpeedX;
      heart.rotation.y += heart.userData.rotationSpeedY;
    });
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });
}

// Auto-init on DOMContentLoaded if container exists
document.addEventListener('DOMContentLoaded', () => {
  try{ initFloatingHearts(); }catch(e){ console.error('initFloatingHearts error', e); }

  // wire up slider clicks if present
  document.querySelectorAll('.slider-images').forEach(container => {
    container.addEventListener('click', (e) => {
      const img = e.target.closest('.slider-img');
      if (!img) return;
      document.querySelectorAll('.slider-img').forEach(s => s.classList.remove('active'));
      img.classList.add('active');
    });
  });
});