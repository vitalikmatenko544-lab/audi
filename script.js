const models = [
	{ name:'RS 3', type:'sport', category:'Спорт', year:'2024', detail:'2.5 TFSI · 400 л.с.', imageQuery:'Audi RS 3' },
	{ name:'R8 V10', type:'sport', category:'Спорт', year:'2023', detail:'5.2 FSI · 620 л.с.', imageQuery:'Audi R8 V10' },
	{ name:'RS6 Avant', type:'sport', category:'Спорт', year:'2025', detail:'4.0 TFSI V8 · 630 л.с.', image:'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/AUDI_RS6_AVANT_C8_China.jpg/1280px-AUDI_RS6_AVANT_C8_China.jpg' },
	{ name:'TT RS', type:'sport', category:'Спорт', year:'2023', detail:'2.5 TFSI · 400 л.с.', imageQuery:'Audi TT RS' },
	{ name:'A6 Avant', type:'sedan', category:'Седан', year:'2025', detail:'3.0 TFSI · 340 л.с.', image:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Audi_A6_Avant_C9_DSC_9790.jpg/1280px-Audi_A6_Avant_C9_DSC_9790.jpg' },
	{ name:'A8 L', type:'sedan', category:'Седан', year:'2024', detail:'4.0 TFSI · 571 л.с.', imageQuery:'Audi A8' },
	{ name:'A4', type:'sedan', category:'Седан', year:'2024', detail:'2.0 TFSI · 204 л.с.', imageQuery:'Audi A4' },
	{ name:'A5 Sportback', type:'sedan', category:'Седан', year:'2024', detail:'2.0 TFSI · 265 л.с.', imageQuery:'Audi A5 Sportback' },
	{ name:'Q8', type:'suv', category:'SUV', year:'2024', detail:'3.0 TFSI · 340 л.с.', imageQuery:'Audi Q8' },
	{ name:'Q7', type:'suv', category:'SUV', year:'2025', detail:'3.0 TDI · 286 л.с.', image:'https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/2025_Audi_Q7_%284M%29_DSC_7473.jpg/1280px-2025_Audi_Q7_%284M%29_DSC_7473.jpg' },
	{ name:'Q5', type:'suv', category:'SUV', year:'2025', detail:'2.0 TFSI · 204 л.с.', imageQuery:'Audi Q5' },
	{ name:'Q4 e-tron', type:'electric', category:'e-tron', year:'2025', detail:'Электро · 299 л.с.', imageQuery:'Audi Q4 e-tron' },
	{ name:'Q6 e-tron', type:'electric', category:'e-tron', year:'2025', detail:'Электро · 489 л.с.', imageQuery:'Audi Q6 e-tron' }
];

const grid = document.querySelector('#modelGrid');
const search = document.querySelector('#searchInput');
const empty = document.querySelector('#emptyState');
let activeFilter = 'all';

function renderModels() {
	const query = search.value.trim().toLowerCase();
	const visible = models.filter(model => (activeFilter === 'all' || model.type === activeFilter) && model.name.toLowerCase().includes(query));
	grid.innerHTML = visible.map((model, index) => `
		<article class="model-card" style="animation-delay:${index * 45}ms">
			<img class="card-image" alt="Audi ${model.name}" style="width:100%;display:block;object-fit:cover">
			<div class="card-meta"><strong>${model.name}</strong><span>${model.category}</span></div>
			<div class="card-detail"><span>${model.year}</span><span>${model.detail}</span></div>
		</article>`).join('');
	empty.classList.toggle('show', visible.length === 0);
	visible.forEach((model, index) => loadModelImage(model, grid.children[index].querySelector('img')));
}

async function loadModelImage(model, image) {
	if (model.image) {
		image.src = model.image;
		return;
	}
	const params = new URLSearchParams({
		action: 'query',
		generator: 'search',
		gsrnamespace: '6',
		gsrsearch: `${model.imageQuery} car`,
		gsrlimit: '10',
		prop: 'imageinfo',
		iiprop: 'url',
		iiurlwidth: '900',
		format: 'json',
		origin: '*'
	});
	try {
		const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
		const data = await response.json();
		const pages = Object.values(data.query?.pages || {});
		const modelKey = model.name.toLowerCase().replace(/[^a-z0-9]/g, '');
		const match = pages.find(page => {
			const titleKey = page.title.toLowerCase().replace(/[^a-z0-9]/g, '');
			return page.imageinfo?.[0]?.thumburl && titleKey.includes(modelKey);
		});
		const result = match;
		if (result) image.src = result.imageinfo[0].thumburl;
		else image.alt = `Фото ${model.name} не найдено`;
	} catch (error) {
		image.alt = `Фото ${model.name} недоступно`;
	}
}

document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
	document.querySelector('.filter.active').classList.remove('active');
	button.classList.add('active');
	activeFilter = button.dataset.filter;
	renderModels();
}));
search.addEventListener('input', renderModels);
document.addEventListener('keydown', event => {
	if (event.key === '/' && document.activeElement !== search) { event.preventDefault(); search.focus(); }
});
renderModels();
