
console.log('main.js loaded');

tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: { sans: ['Plus Jakarta Sans', 'sans-serif'] }
        }
    }
};



const doc = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const tabEncBtn = document.getElementById('tabEncBtn');
const tabDecBtn = document.getElementById('tabDecBtn');
const sectionEnc = document.getElementById('sectionEncode');
const sectionDec = document.getElementById('sectionDecode');

// mobile bottom nav buttons
const mobileEncBtn = document.getElementById('mobileEncBtn');
const mobileDecBtn = document.getElementById('mobileDecBtn');

const inputImgEnc = document.getElementById('inputImgEnc');
const inputImgDec = document.getElementById('inputImgDec');
const msgEnc = document.getElementById('msgEnc');
const btnEncode = document.getElementById('btnEncode');
const btnDecode = document.getElementById('btnDecode');

const encPreview = document.getElementById('encImg');
const decPreview = document.getElementById('decImg');
const encPlaceholder = document.getElementById('encPlaceholder');
const decPlaceholder = document.getElementById('decPlaceholder');
const encPreviewCont = document.getElementById('encPreviewContainer');
const decPreviewCont = document.getElementById('decPreviewContainer');

const finalMsg = document.getElementById('finalMsg');
const resultBox = document.getElementById('resultBox');
const cvs = document.getElementById('c');
const ctx = cvs.getContext('2d');


doc.classList.add(localStorage.getItem('theme') === 'dark' ? 'dark' : 'light');

themeToggle.addEventListener('click', () => {
    doc.classList.toggle('dark');
    localStorage.setItem('theme', doc.classList.contains('dark') ? 'dark' : 'light');
});

function switchTab(type) {
    const isEnc = type === 'encode';
    


    
    // Bo'limlarni ko'rsatish/yashirish
    sectionEnc.classList.toggle('hidden', !isEnc);
    sectionDec.classList.toggle('hidden', isEnc);
    
    if (isEnc) {
        // Yashirish tabini aktiv qilish
        tabEncBtn.classList.add('tab-active');
        tabEncBtn.classList.remove('text-slate-400');
        
        // O'qish tabini o'chirish
        tabDecBtn.classList.remove('tab-active');
        tabDecBtn.classList.add('text-slate-400');

        // mobile nav highlight
        mobileEncBtn?.classList.add('text-indigo-500');
        mobileDecBtn?.classList.remove('text-indigo-500');
    } else {
        // O'qish tabini aktiv qilish
        tabDecBtn.classList.add('tab-active');
        tabDecBtn.classList.remove('text-slate-400');
        
        // Yashirish tabini o'chirish
        tabEncBtn.classList.remove('tab-active');
        tabEncBtn.classList.add('text-slate-400');

        // mobile nav highlight
        mobileDecBtn?.classList.add('text-indigo-500');
        mobileEncBtn?.classList.remove('text-indigo-500');
    }
}

tabEncBtn.addEventListener('click', () => switchTab('encode'));
tabDecBtn.addEventListener('click', () => switchTab('decode'));

// mobile nav listeners
mobileEncBtn?.addEventListener('click', () => switchTab('encode'));
mobileDecBtn?.addEventListener('click', () => switchTab('decode'));

function handlePreview(input, type) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            const previewImg = type === 'enc' ? encPreview : decPreview;
            const placeholder = type === 'enc' ? encPlaceholder : decPlaceholder;
            const container = type === 'enc' ? encPreviewCont : decPreviewCont;

            previewImg.src = e.target.result;
            placeholder.classList.add('hidden');
            container.classList.remove('hidden');
        };
        reader.readAsDataURL(input.files[0]);
    }
}

inputImgEnc.addEventListener('change', () => handlePreview(inputImgEnc, 'enc'));
inputImgDec.addEventListener('change', () => handlePreview(inputImgDec, 'dec'));


// Encode
btnEncode.addEventListener('click', () => {
    const file = inputImgEnc.files[0];
    const message = msgEnc.value;
const blockSize = 8;
    if(!file || !message) return alert("Rasm va matn kiriting!");

    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
        cvs.width = img.width; 
        cvs.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const data = ctx.getImageData(0, 0, cvs.width, cvs.height);
        let bin = message.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join('') + '0000000000000000';
        
        for(let i=0; i<bin.length; i++) {
            let idx = Math.floor(i/3)*4 + (i%3);
            data.data[idx] = (data.data[idx] & 0xFE) | parseInt(bin[i]);
        }
        
        ctx.putImageData(data, 0, 0);   
        const a = document.createElement('a');
      a.download = 'secret_data.png';
        a.href = cvs.toDataURL('image/png');
        a.click();
    };
});

// (Decode)
btnDecode.addEventListener('click', () => {
    const file = inputImgDec.files[0];
    if(!file) return alert("Rasm tanlang!");

    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
        cvs.width = img.width; 
        cvs.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const data = ctx.getImageData(0, 0, cvs.width, cvs.height).data;
        let bin = "", res = "";
        
        for(let i=0; i<data.length; i++) {
            if((i+1)%4 === 0) continue;
            bin += (data[i] & 1);
            if(bin.length === 8) {
                if(bin === "00000000") break;
                res += String.fromCharCode(parseInt(bin, 2));
                bin = "";
            }
        }
        finalMsg.innerText = res || "Xabar topilmadi.";
        resultBox.classList.remove('hidden');
    };
});