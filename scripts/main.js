document.addEventListener('DOMContentLoaded', () => {
    // Contador de Tempo de Namoro
    const updateCounter = () => {
        const startDate = new Date(2024, 6, 24); // 24 de Julho de 2024
        const now = new Date();
        const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        // 1. Tempo Juntos (Cálculo O(1) sem loops)
        let elapsedYears = todayMidnight.getFullYear() - startDate.getFullYear();
        let elapsedMonths = todayMidnight.getMonth() - startDate.getMonth();
        let elapsedDays = todayMidnight.getDate() - startDate.getDate();

        if (elapsedDays < 0) {
            elapsedMonths--;
            const previousMonth = new Date(todayMidnight.getFullYear(), todayMidnight.getMonth(), 0);
            elapsedDays += previousMonth.getDate();
        }
        
        if (elapsedMonths < 0) {
            elapsedYears--;
            elapsedMonths += 12;
        }

        let timeTogetherText = [];
        if (elapsedYears > 0) timeTogetherText.push(`${elapsedYears} ${elapsedYears === 1 ? 'ano' : 'anos'}`);
        if (elapsedMonths > 0) timeTogetherText.push(`${elapsedMonths} ${elapsedMonths === 1 ? 'mês' : 'meses'}`);
        if (elapsedDays > 0) timeTogetherText.push(`${elapsedDays} ${elapsedDays === 1 ? 'dia' : 'dias'}`);
        
        let togetherStr = timeTogetherText.length > 0 ? timeTogetherText.join(', ').replace(/, ([^,]*)$/, ' e $1') + ' juntos' : 'Hoje é o grande dia!';

        // 2. Próximo Aniversário (Cálculo O(1) sem loops)
        let nextAnniversary = new Date(now.getFullYear(), 6, 24);
        if (todayMidnight > nextAnniversary) {
            nextAnniversary.setFullYear(now.getFullYear() + 1);
        }

        let nextMonths = nextAnniversary.getMonth() - todayMidnight.getMonth();
        let nextDays = nextAnniversary.getDate() - todayMidnight.getDate();

        if (nextDays < 0) {
            nextMonths--;
            const previousMonth = new Date(nextAnniversary.getFullYear(), nextAnniversary.getMonth(), 0);
            nextDays += previousMonth.getDate();
        }
        
        if (nextMonths < 0) {
            nextMonths += 12;
        }

        let nextText = [];
        if (nextMonths > 0) nextText.push(`${nextMonths} ${nextMonths === 1 ? 'mês' : 'meses'}`);
        if (nextDays > 0) nextText.push(`${nextDays} ${nextDays === 1 ? 'dia' : 'dias'}`);
        
        let nextStr = '';
        if (nextMonths === 0 && nextDays === 0) {
            nextStr = 'Feliz aniversário de namoro!';
        } else {
            nextStr = `${nextText.join(' e ')} para mais 1 ano`;
        }

        const counterEl = document.getElementById('relationship-counter');
        if (counterEl) {
            counterEl.innerHTML = `${togetherStr} <span style="color: rgba(255,255,255,0.6); margin: 0 5px;">•</span> <span style="color: #e5e5e5; font-weight: normal;">${nextStr}</span>`;
        }
    };

    // Atualiza o contador imediatamente na tela
    updateCounter();
    // Continua atualizando a cada 1 hora em background (setInterval)
    setInterval(updateCounter, 1000 * 60 * 60);

    // Definir a imagem de fundo principal
    const heroSection = document.getElementById('hero');
    heroSection.style.backgroundImage = `url('${coupleData.heroImage}')`;

    // Renderizar a lista de momentos
    const momentsContainer = document.getElementById('moments-container');
    
    coupleData.moments.forEach(moment => {
        const card = document.createElement('div');
        card.className = 'moment-card';
        
        const img = document.createElement('img');
        img.src = moment.imageUrl;
        img.alt = 'Nosso Momento';
        img.loading = 'lazy';
        
        card.appendChild(img);
        momentsContainer.appendChild(card);
    });

    // Habilitar scroll horizontal por arrasto do mouse e roda do mouse no desktop
    if (momentsContainer) {
        // 1. Scroll com a roda do mouse (wheel)
        momentsContainer.addEventListener('wheel', (e) => {
            if (e.deltaY !== 0) {
                e.preventDefault();
                momentsContainer.scrollLeft += e.deltaY;
            }
        }, { passive: false });

        // 2. Scroll arrastando o mouse (drag to scroll)
        let isDown = false;
        let startX;
        let scrollLeftVal;

        momentsContainer.addEventListener('mousedown', (e) => {
            isDown = true;
            momentsContainer.classList.add('active');
            startX = e.pageX - momentsContainer.offsetLeft;
            scrollLeftVal = momentsContainer.scrollLeft;
        });

        momentsContainer.addEventListener('dragstart', (e) => {
            e.preventDefault();
        });

        momentsContainer.addEventListener('mouseleave', () => {
            isDown = false;
            momentsContainer.classList.remove('active');
        });

        momentsContainer.addEventListener('mouseup', () => {
            isDown = false;
            momentsContainer.classList.remove('active');
        });

        momentsContainer.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - momentsContainer.offsetLeft;
            const walk = (x - startX) * 1.5; // Ajuste de sensibilidade
            momentsContainer.scrollLeft = scrollLeftVal - walk;
        });
    }

    // Renderizar Episódios
    const episodesContainer = document.getElementById('episodes-container');
    
    coupleData.episodes.forEach(ep => {
        const item = document.createElement('div');
        item.className = 'episode-item';
        
        item.innerHTML = `
            <div class="episode-thumb">
                <img src="${ep.imageUrl}" alt="${ep.title}" loading="lazy">
                <i class="fas fa-play episode-play"></i>
            </div>
            <div class="episode-info">
                <h4>${ep.title}</h4>
                <p>${ep.description}</p>
            </div>
        `;
        
        episodesContainer.appendChild(item);
    });

    // Lógica do Player de Música (Trilha Sonora - Áudio Local)
    const audioPlayer = document.getElementById('audio-player');
    let currentTrackIndex = 0;
    let isPlaying = false;

    // Elementos do DOM do Player
    const playerCover = document.getElementById('player-cover');
    const playerTitle = document.getElementById('player-title');
    const playerArtist = document.getElementById('player-artist');
    const playPauseIcon = document.getElementById('play-pause-icon');
    const activePlayerCard = document.querySelector('.active-player-card');
    const btnPlayPause = document.getElementById('btn-play-pause');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const progressBar = document.getElementById('progress-bar');
    const progressHandle = document.getElementById('progress-handle');
    const progressContainer = document.getElementById('progress-container');
    const currentTimeEl = document.getElementById('current-time');
    const durationTimeEl = document.getElementById('duration-time');
    const playlistItemsContainer = document.getElementById('playlist-items');

    // Inicializar Playlist na tela
    const renderPlaylist = () => {
        playlistItemsContainer.innerHTML = '';
        coupleData.soundtrack.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = `playlist-item ${index === currentTrackIndex ? 'active' : ''}`;
            if (index === currentTrackIndex && isPlaying) {
                item.classList.add('is-playing');
            }
            
            item.innerHTML = `
                <span class="track-index">${index + 1}</span>
                <div class="track-thumbnail">
                    <img src="${track.imageUrl}" alt="${track.title}">
                </div>
                <div class="track-details">
                    <div class="track-title">${track.title}</div>
                    <div class="track-artist">${track.artist}</div>
                </div>
                <div class="track-play-indicator">
                    <i class="fas fa-volume-up"></i>
                </div>
            `;
            
            item.addEventListener('click', () => {
                playTrack(index);
            });
            
            playlistItemsContainer.appendChild(item);
        });
    };

    // Atualizar UI com informações da faixa atual
    const updatePlayerUI = () => {
        const track = coupleData.soundtrack[currentTrackIndex];
        if (!track) return;
        
        playerCover.src = track.imageUrl;
        playerTitle.textContent = track.title;
        playerArtist.textContent = track.artist;
        
        // Atualizar classe ativa na playlist
        document.querySelectorAll('.playlist-item').forEach((item, idx) => {
            if (idx === currentTrackIndex) {
                item.classList.add('active');
                if (isPlaying) {
                    item.classList.add('is-playing');
                } else {
                    item.classList.remove('is-playing');
                }
            } else {
                item.classList.remove('active', 'is-playing');
            }
        });
        
        if (isPlaying) {
            playPauseIcon.className = 'fas fa-pause';
            activePlayerCard.classList.add('is-playing');
        } else {
            playPauseIcon.className = 'fas fa-play';
            activePlayerCard.classList.remove('is-playing');
        }
    };

    // Alternar reprodução
    const togglePlay = () => {
        if (!audioPlayer) return;
        
        if (isPlaying) {
            audioPlayer.pause();
            isPlaying = false;
        } else {
            audioPlayer.play().catch(err => {
                console.log("Reprodução impedida pelo navegador:", err);
            });
            isPlaying = true;
        }
        updatePlayerUI();
    };

    // Tocar faixa por index
    const playTrack = (index) => {
        if (index < 0) index = coupleData.soundtrack.length - 1;
        if (index >= coupleData.soundtrack.length) index = 0;
        
        const trackChanged = (currentTrackIndex !== index);
        currentTrackIndex = index;
        
        if (trackChanged) {
            audioPlayer.src = coupleData.soundtrack[currentTrackIndex].url;
            audioPlayer.load();
            isPlaying = true;
            audioPlayer.play().catch(err => {
                console.log("Erro ao iniciar reprodução:", err);
                isPlaying = false;
                updatePlayerUI();
            });
        } else {
            togglePlay();
        }
        updatePlayerUI();
    };

    const nextTrack = () => {
        playTrack(currentTrackIndex + 1);
    };

    const prevTrack = () => {
        playTrack(currentTrackIndex - 1);
    };

    // Formatar segundos em MM:SS
    const formatTime = (seconds) => {
        if (isNaN(seconds) || seconds === undefined) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Eventos do Elemento de Áudio Nativo
    audioPlayer.addEventListener('timeupdate', () => {
        const currentTime = audioPlayer.currentTime;
        const duration = audioPlayer.duration;
        
        if (duration > 0) {
            const percent = (currentTime / duration) * 100;
            progressBar.style.width = `${percent}%`;
            if (progressHandle) {
                progressHandle.style.left = `${percent}%`;
            }
            currentTimeEl.textContent = formatTime(currentTime);
            durationTimeEl.textContent = formatTime(duration);
        }
    });

    audioPlayer.addEventListener('loadedmetadata', () => {
        durationTimeEl.textContent = formatTime(audioPlayer.duration);
    });

    audioPlayer.addEventListener('ended', () => {
        isPlaying = false;
        nextTrack(); // Toca a próxima automaticamente
    });

    // Evento de clique para avançar/retroceder na barra de progresso
    progressContainer.addEventListener('click', (e) => {
        const duration = audioPlayer.duration;
        if (!duration || duration <= 0) return;
        
        const rect = progressContainer.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        
        const newTime = (clickX / width) * duration;
        audioPlayer.currentTime = newTime;
        
        const percent = (clickX / width) * 100;
        progressBar.style.width = `${percent}%`;
        if (progressHandle) {
            progressHandle.style.left = `${percent}%`;
        }
        currentTimeEl.textContent = formatTime(newTime);
        
        if (!isPlaying) {
            togglePlay();
        }
    });

    // Event Listeners dos botões
    btnPlayPause.addEventListener('click', togglePlay);
    btnNext.addEventListener('click', nextTrack);
    btnPrev.addEventListener('click', prevTrack);

    // Inicializar o carregamento da primeira música e atualizar UI
    const initPlayer = () => {
        const track = coupleData.soundtrack[currentTrackIndex];
        if (track) {
            audioPlayer.src = track.url;
            audioPlayer.load();
        }
        renderPlaylist();
        updatePlayerUI();
    };

    initPlayer();


    // Efeito de scroll no cabeçalho
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
});
