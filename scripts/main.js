// Smooth mobile nav toggle
(function(){
	const toggle = document.querySelector('.nav-toggle');
	const nav = document.querySelector('.main-nav');
	if(!toggle || !nav) return;
	toggle.addEventListener('click', () => {
		const open = nav.style.display === 'flex';
		nav.style.display = open ? 'none' : 'flex';
		nav.style.flexDirection = 'column';
		nav.style.gap = '18px';
		nav.style.position = 'absolute';
		nav.style.top = '72px';
		nav.style.right = '24px';
		nav.style.padding = '16px 18px';
		nav.style.background = '#111120';
		nav.style.border = '1px solid rgba(255,255,255,.06)';
		nav.style.borderRadius = '12px';
	});
})();

// Scroll reveal
(function(){
	const groupIndex = new Map();
	const io = new IntersectionObserver((entries) => {
		for (const e of entries){
			if (e.isIntersecting) {
				// stagger within the same section
				const section = e.target.closest('.section') || document.body;
				const i = (groupIndex.get(section) || 0);
				e.target.style.transitionDelay = `${Math.min(i * 60, 360)}ms`;
				groupIndex.set(section, i + 1);
				e.target.classList.add('is-visible');
				io.unobserve(e.target);
			}
		}
	},{threshold: .15});
	document.querySelectorAll('[data-sr]').forEach(el => io.observe(el));
})();

// Circular meters animate on view
(function(){
	const meters = document.querySelectorAll('.meter');
	if (!meters.length) return;
	const circumference = 2 * Math.PI * 52; // r = 52 (from CSS/SVG)
	const io = new IntersectionObserver((entries)=>{
		for (const e of entries){
			if(!e.isIntersecting) continue;
			const meter = e.target;
			const fg = meter.querySelector('.fg');
			if (!fg) continue;
			const p = parseInt(meter.getAttribute('data-percent') || '0', 10);
			const offset = circumference * (1 - p / 100);
			fg.style.strokeDasharray = String(circumference);
			fg.style.strokeDashoffset = String(circumference);
			requestAnimationFrame(()=>{
				fg.style.transition = 'stroke-dashoffset 1.2s ease .1s';
				fg.style.strokeDashoffset = String(offset);
			});
			io.unobserve(meter);
		}
	},{threshold:.3});
	meters.forEach(m => io.observe(m));
})();

// Parallax tilt on avatar
(function(){
	const orbit = document.querySelector('.avatar-orbit');
	if (!orbit) return;
	let raf = 0;
	function onMove(e){
		cancelAnimationFrame(raf);
		const rect = orbit.getBoundingClientRect();
		const cx = rect.left + rect.width/2;
		const cy = rect.top + rect.height/2;
		const dx = (e.clientX - cx)/rect.width;
		const dy = (e.clientY - cy)/rect.height;
		raf = requestAnimationFrame(()=>{
			orbit.style.transform = `perspective(900px) rotateX(${dy * -6}deg) rotateY(${dx * 10}deg) translateY(-2px) scale(1.01)`;
		});
	}
	function reset(){ orbit.style.transform = 'none'; }
	orbit.addEventListener('mousemove', onMove);
	orbit.addEventListener('mouseleave', reset);
})();

// Rotating hero title (smooth vertical slider, no layout shift)
(function(){
	const track = document.getElementById('title-track');
	if(!track) return;
	const items = Array.from(track.querySelectorAll('.rotator-item'));
	if(items.length === 0) return;
	// Clone first for seamless loop
	track.appendChild(items[0].cloneNode(true));
	let index = 0;
	let itemHeight = items[0].offsetHeight;
	let running = false;
	function setTransform(y, withTransition = true){
		if(!withTransition){
			track.style.transition = 'none';
			track.style.transform = `translateY(${y}px)`;
			// force reflow then restore transition
			void track.offsetHeight;
			track.style.transition = '';
		}else{
			track.style.transform = `translateY(${y}px)`;
		}
	}
	function next(){
		if(running) return;
		running = true;
		index += 1;
		setTransform(-itemHeight * index, true);
		// when last (clone) is visible, reset back to 0 instantly after transition
		const duration = 800;
		setTimeout(()=>{
			if(index >= items.length){
				index = 0;
				setTransform(0, false);
			}
			running = false;
		}, duration + 40);
	}
	// Resize observer to keep height stable across responsive changes
	const ro = new ResizeObserver(()=>{
		itemHeight = items[0].offsetHeight;
		setTransform(-itemHeight * index, false);
	});
	ro.observe(items[0]);
	setTransform(0, false);
	setInterval(next, 3200);
})();

// SVG gradient insertion for meters
(function(){
	document.querySelectorAll('.meter svg').forEach(svg=>{
		const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
		const lg = document.createElementNS('http://www.w3.org/2000/svg','linearGradient');
		lg.setAttribute('id','grad');
		lg.setAttribute('x1','0%');lg.setAttribute('y1','0%');
		lg.setAttribute('x2','100%');lg.setAttribute('y2','0%');
		const s1 = document.createElementNS('http://www.w3.org/2000/svg','stop');
		const s2 = document.createElementNS('http://www.w3.org/2000/svg','stop');
		s1.setAttribute('offset','0%');s1.setAttribute('stop-color','#8a5cf6');
		s2.setAttribute('offset','100%');s2.setAttribute('stop-color','#c46aff');
		lg.appendChild(s1);lg.appendChild(s2);defs.appendChild(lg);svg.prepend(defs);
	});
})();

// Back-to-top smooth
(function(){
	const toTop = document.querySelector('.to-top');
	if(!toTop) return;
	toTop.addEventListener('click', (e)=>{
		e.preventDefault();
		window.scrollTo({top:0, behavior:'smooth'});
	});
})();

// Gentle parallax for hero layers (mouse + scroll)
(function(){
	const layers = document.querySelectorAll('.hero-bg [data-depth]');
	if(!layers.length) return;
	// Disable heavy parallax on touch devices or reduced motion
	const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const isCoarse = window.matchMedia('(pointer: coarse)').matches;
	const lowHw = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
	              (navigator.deviceMemory && navigator.deviceMemory <= 4);
	if (prefersReduced) document.body.classList.add('low-motion');
	if (isCoarse && window.innerWidth <= 520) document.body.classList.add('low-motion');
	if (lowHw) document.body.classList.add('low-motion');

	let vp = {w: window.innerWidth, h: window.innerHeight};
	let target = {x:0,y:0,s:0}, current = {x:0,y:0,s:0};
	let ticking = false;
	let active = true;

	const io = new IntersectionObserver(([entry])=>{
		active = !!entry?.isIntersecting;
	},{threshold:.05});
	const hero = document.querySelector('.hero');
	if (hero) io.observe(hero);

	function tick(){
		if(!active){ ticking = false; return; }
		// ease towards target
		current.x += (target.x - current.x) * 0.08;
		current.y += (target.y - current.y) * 0.08;
		current.s += (target.s - current.s) * 0.08;
		for (const el of layers){
			const d = parseFloat(el.getAttribute('data-depth') || '0');
			const tx = current.x * d;
			const ty = current.y * d + current.s * d * 0.6;
			el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
		}
		ticking = false;
	}
	function requestTick(){
		if(!ticking){ ticking = true; requestAnimationFrame(tick); }
	}
	window.addEventListener('resize', ()=>{ vp = {w: innerWidth, h: innerHeight}; }, {passive:true});
	// Only enable mouse parallax when pointer is fine
	if (!isCoarse && !prefersReduced){
		window.addEventListener('mousemove', (e)=>{
			const cx = vp.w/2, cy = vp.h/2;
			target.x = ((e.clientX - cx) / cx) * 10;
			target.y = ((e.clientY - cy) / cy) * 6;
			target.s = window.scrollY / 100;
			requestTick();
		},{passive:true});
	}
	window.addEventListener('scroll', ()=>{
		target.s = window.scrollY / 100;
		requestTick();
	},{passive:true});
	requestTick();
})();

// Birds generator (lightweight)
(function(){
	const host = document.getElementById('birds-anim');
	if(!host) return;
	let spawnTimer = 0;
	let running = true;
	function spawnBird(){
		const li = document.createElement('li');
		li.className = 'bird';
		const top = 18 + Math.random() * 56; // within hero sky
		const dur = (document.body.classList.contains('low-motion') ? 3.8 : 2.8) + Math.random() * 2.2;
		const delay = Math.random() * 0.6;
		li.style.top = `${top}%`;
		li.style.animationDuration = `${dur}s`;
		li.style.animationDelay = `${delay}s`;
		li.style.opacity = String(0.45 + Math.random()*0.35);
		host.appendChild(li);
		setTimeout(()=> li.remove(), (dur + delay) * 1000);
	}
	// Initial flock
	for(let i=0;i<(document.body.classList.contains('low-motion') ? 8 : 14);i++) spawnBird();
	// Continuous spawn
	function start(){
		if (spawnTimer) return;
		const rate = document.body.classList.contains('low-motion') ? 1400 : 900;
		spawnTimer = setInterval(spawnBird, rate);
	}
	function stop(){
		clearInterval(spawnTimer);
		spawnTimer = 0;
	}
	document.addEventListener('visibilitychange', ()=>{
		if (document.hidden) { stop(); running = false; }
		else { start(); running = true; }
	});
	start();
})();

// Contact form (FormSubmit AJAX + validation)
(function(){
	const form = document.getElementById('contact-form');
	const status = document.getElementById('form-status');
	if(!form) return;
	function setStatus(msg, ok){
		if(!status) return;
		status.textContent = msg;
		status.style.color = ok ? '#a6ffb0' : '#ffb3b3';
	}
	form.addEventListener('submit', async (e)=>{
		e.preventDefault();
		// basic validation
		const fd = new FormData(form);
		const name = (fd.get('name')||'').toString().trim();
		const email = (fd.get('email')||'').toString().trim();
		const subject = (fd.get('subject')||'').toString().trim();
		const message = (fd.get('message')||'').toString().trim();
		if(!name || !email || !subject || !message){
			setStatus('Please fill in all fields.', false);
			return;
		}
		try{
			setStatus('Sending…', true);
			const res = await fetch(form.action, {
				method: 'POST',
				body: fd,
				headers: { 'Accept': 'application/json' }
			});
			if(res.ok){
				form.reset();
				setStatus('Thank you! Your message has been sent.', true);
			}else{
				setStatus('Could not send message. Please try again later.', false);
			}
		}catch(err){
			setStatus('Network error. Please try again.', false);
		}
	});
})();
