// --- 데이터 (Mock Data) ---
const SPACE_CATEGORIES = [
    { id: 'study', name: '스터디룸', icon: 'users', color: 'bg-blue' },
    { id: 'media', name: '미디어실', icon: 'monitor', color: 'bg-indigo' },
    { id: 'practice', name: '연습실', icon: 'music', color: 'bg-rose' },
    { id: 'meeting', name: '회의실', icon: 'map', color: 'bg-emerald' },
];

const ROOMS = {
    study: [
        { id: 's1', name: '스터디룸 A (4인)', capacity: 4 },
        { id: 's2', name: '스터디룸 B (6인)', capacity: 6 },
        { id: 's3', name: '스터디룸 C (4인)', capacity: 4 },
        { id: 's4', name: '스터디룸 D (8인)', capacity: 8 },
    ],
    media: [
        { id: 'm1', name: '영상 편집실 1', capacity: 2 },
        { id: 'm2', name: '영상 편집실 2', capacity: 2 },
    ],
    practice: [
        { id: 'p1', name: '피아노 연습실 1', capacity: 1 },
        { id: 'p2', name: '밴드 연습실', capacity: 5 },
    ],
    meeting: [
        { id: 'mt1', name: '대회의실', capacity: 20 },
    ],
};

// SVG 아이콘 맵
const ICONS = {
    users: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    monitor: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    music: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    map: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`
};

// --- 상태 관리 ---
let currentStep = 0;
let selectedCategory = null;
let selectedRoom = null;
let selectedTime = null;
let studentId = '';
let idleTimer = null;

// --- DOM 요소 ---
const steps = [
    document.getElementById('step-0'),
    document.getElementById('step-1'),
    document.getElementById('step-2'),
    document.getElementById('step-3'),
    document.getElementById('step-4'),
    document.getElementById('step-5')
];
const header = document.getElementById('main-header');
const headerTitle = document.getElementById('header-title');
const btnBack = document.getElementById('btn-back');
const btnHome = document.getElementById('btn-home');

// --- 초기화 및 이벤트 리스너 ---
function init() {
    renderCategories();
    
    // 대기 화면 클릭 이벤트
    steps[0].addEventListener('click', () => setStep(1));
    
    // 네비게이션 버튼 이벤트
    btnBack.addEventListener('click', () => {
        if (currentStep > 1) setStep(currentStep - 1);
        else setStep(0);
    });
    btnHome.addEventListener('click', resetApp);

    // 자동 초기화 감지
    document.body.addEventListener('click', resetIdleTimer);
    document.body.addEventListener('touchstart', resetIdleTimer);
    resetIdleTimer();
}

// --- 핵심 로직 ---

function setStep(step) {
    currentStep = step;
    
    // 모든 스텝 숨기기 & 현재 스텝 보이기
    steps.forEach((el, idx) => {
        if(idx === step) el.classList.remove('hidden');
        else el.classList.add('hidden');
    });

    // 헤더 관리
    if (step === 0) {
        header.classList.add('hidden');
    } else {
        header.classList.remove('hidden');
        btnBack.classList.remove('hidden');
        if (step === 1) btnBack.classList.add('hidden');
    }

    // 헤더 타이틀 변경
    switch(step) {
        case 1: headerTitle.textContent = "이용하실 공간을 선택해주세요"; break;
        case 2: headerTitle.textContent = `${selectedCategory.name} 선택`; break;
        case 3: headerTitle.textContent = "이용 시간을 선택해주세요"; break;
        case 4: headerTitle.textContent = "학번을 입력해주세요"; break;
        case 5: headerTitle.textContent = "예약 완료"; break;
    }

    // 타이머 리셋
    resetIdleTimer();
}

function resetApp() {
    selectedCategory = null;
    selectedRoom = null;
    selectedTime = null;
    studentId = '';
    setStep(0);
}

// 자동 초기화 타이머 (30초)
function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (currentStep !== 0) {
        idleTimer = setTimeout(() => {
            resetApp();
        }, 30000);
    }
}

// --- 렌더링 함수 ---

// Step 1: 카테고리 렌더링
function renderCategories() {
    const container = document.getElementById('category-list');
    container.innerHTML = SPACE_CATEGORIES.map(cat => `
        <button class="card-btn ${cat.color}" onclick="selectCategory('${cat.id}')">
            <div style="background: rgba(255,255,255,0.2); padding: 16px; border-radius: 50%;">
                ${ICONS[cat.icon]}
            </div>
            <span style="font-size: 1.8rem; font-weight: 700;">${cat.name}</span>
        </button>
    `).join('');
}

function selectCategory(id) {
    selectedCategory = SPACE_CATEGORIES.find(c => c.id === id);
    renderRooms(id);
    setStep(2);
}

// Step 2: 룸 렌더링
function renderRooms(categoryId) {
    const container = document.getElementById('room-list');
    const roomData = ROOMS[categoryId];
    
    if (!roomData) return;

    container.innerHTML = roomData.map((room, idx) => `
        <button class="card-btn room-card" onclick="selectRoom('${room.id}', ${idx})">
            <div style="display: flex; justify-content: space-between; width: 100%;">
                <span style="font-size: 1.5rem; font-weight: 700;">${room.name}</span>
                <span style="background: var(--gray-100); color: var(--gray-400); padding: 4px 12px; border-radius: 99px; font-size: 0.9rem;">
                    최대 ${room.capacity}명
                </span>
            </div>
            <p style="color: var(--gray-400);">터치하여 시간 선택하기</p>
        </button>
    `).join('');
}

function selectRoom(roomId, idx) {
    selectedRoom = ROOMS[selectedCategory.id][idx];
    document.getElementById('selected-room-name').textContent = selectedRoom.name;
    renderTimeSlots();
    setStep(3);
}

// Step 3: 시간 슬롯 렌더링 (랜덤 생성)
function renderTimeSlots() {
    const container = document.getElementById('time-list');
    let html = '';
    
    for (let i = 9; i < 21; i++) {
        const isAvailable = Math.random() > 0.3; // 30% 확률로 마감
        const timeStr = `${i}:00`;
        
        html += `
            <button class="time-btn ${isAvailable ? 'available' : 'disabled'}" 
                    ${!isAvailable ? 'disabled' : ''} 
                    onclick="selectTime('${timeStr}')">
                ${timeStr}
                <span class="status-text ${isAvailable ? 'status-available' : 'status-disabled'}">
                    ${isAvailable ? '예약가능' : '마감됨'}
                </span>
            </button>
        `;
    }
    container.innerHTML = html;
}

function selectTime(time) {
    selectedTime = time;
    studentId = ''; // 학번 초기화
    updateNumpadDisplay();
    setStep(4);
}

// Step 4: 학번 입력 관련
function addNumber(num) {
    if (studentId.length < 8) {
        studentId += num;
        updateNumpadDisplay();
    }
}

function deleteNumber() {
    studentId = studentId.slice(0, -1);
    updateNumpadDisplay();
}

function clearNumber() {
    studentId = '';
    updateNumpadDisplay();
}

function updateNumpadDisplay() {
    const display = document.getElementById('student-id-display');
    const btn = document.getElementById('btn-confirm');
    
    if (studentId.length === 0) {
        display.innerHTML = '<span style="color: #d1d5db; font-size: 1.5rem; letter-spacing: normal;">학번 입력</span>';
    } else {
        display.textContent = studentId;
    }

    // 4자리 이상일 때 활성화
    if (studentId.length >= 4) {
        btn.disabled = false;
    } else {
        btn.disabled = true;
    }
}

function handleComplete() {
    setStep(5);
    
    // 영수증 정보 채우기
    document.getElementById('receipt-room').textContent = selectedRoom.name;
    document.getElementById('receipt-time').textContent = `오늘 ${selectedTime}`;
    document.getElementById('receipt-id').textContent = studentId;

    // 5초 후 자동 홈 이동
    setTimeout(() => {
        if (currentStep === 5) {
            resetApp();
        }
    }, 5000);
}

// 앱 실행
init();
