// ==========================================================================
// WEDDING INVITATION LOGIC - RETA & YOGA
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const coverOverlay = document.getElementById("cover-overlay");
    const openInvitationBtn = document.getElementById("open-invitation-btn");
    const mainContent = document.getElementById("main-content");
    
    const bgMusic = document.getElementById("bg-music");
    const musicBtn = document.getElementById("music-btn");
    const musicIcon = document.getElementById("music-icon");
    
    const guestNameEl = document.getElementById("guest-name");
    
    const rsvpForm = document.getElementById("rsvp-form");
    const rsvpStatus = document.getElementById("form-status");
    const guestCountGroup = document.getElementById("guest-count-group");
    const guestbookList = document.getElementById("guestbook-list");
    const ucapanCountEl = document.getElementById("ucapan-count");
    
    const toast = document.getElementById("toast");
    
    // Target Wedding Date: 17 October 2026 08:00:00 WIB (UTC+7)
    const weddingDate = new Date("October 17, 2026 08:00:00").getTime();

    // ==========================================================================
    // 1. GUEST NAME INDIRECTION (URL QUERY PARSING)
    // ==========================================================================
    const getGuestName = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const guestName = urlParams.get("to") || urlParams.get("u");
        if (guestName) {
            // Clean up name from URL (e.g. replace '+' or '%20' with space)
            return decodeURIComponent(guestName.replace(/\+/g, " "));
        }
        return "Tamu Undangan"; // Default name
    };
    guestNameEl.textContent = getGuestName();

    // ==========================================================================
    // 2. UNLOCK INVITATION (COVER BUTTON CLICK)
    // ==========================================================================
    openInvitationBtn.addEventListener("click", () => {
        // Unlock scroll on body
        mainContent.classList.remove("main-content-hidden");
        
        // Slide cover overlay out
        coverOverlay.classList.add("unlocked");
        
        // Start background music
        playMusic();
        
        // Initialize AOS (Animate on Scroll)
        if (typeof AOS !== "undefined") {
            AOS.init({
                duration: 1000,
                once: true,
                offset: 120,
            });
        }
        
        // Trigger a scroll offset fix (some browsers hold scroll positions)
        window.scrollTo({ top: 0, behavior: "instant" });
    });

    // ==========================================================================
    // 3. BACKGROUND MUSIC LOGIC
    // ==========================================================================
    let isPlaying = false;

    const playMusic = () => {
        bgMusic.play().then(() => {
            isPlaying = true;
            musicBtn.classList.add("playing");
            musicIcon.className = "fa-solid fa-pause";
        }).catch((err) => {
            console.log("Music play blocked or failed: ", err);
        });
    };

    const pauseMusic = () => {
        bgMusic.pause();
        isPlaying = false;
        musicBtn.classList.remove("playing");
        musicIcon.className = "fa-solid fa-play";
    };

    musicBtn.addEventListener("click", () => {
        if (isPlaying) {
            pauseMusic();
        } else {
            playMusic();
        }
    });

    // ==========================================================================
    // 4. COUNTDOWN TIMER LOGIC
    // ==========================================================================
    const updateCountdown = () => {
        const now = new Date().getTime();
        const difference = weddingDate - now;

        if (difference <= 0) {
            // Target date reached or passed
            document.getElementById("days").textContent = "00";
            document.getElementById("hours").textContent = "00";
            document.getElementById("minutes").textContent = "00";
            document.getElementById("seconds").textContent = "00";
            clearInterval(countdownInterval);
            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        document.getElementById("days").textContent = String(days).padStart(2, "0");
        document.getElementById("hours").textContent = String(hours).padStart(2, "0");
        document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
        document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
    };

    const countdownInterval = setInterval(updateCountdown, 1000);
    updateCountdown(); // Run immediately

    // ==========================================================================
    // 5. RSVP & GUESTBOOK (LOCAL STORAGE MECHANISM)
    // ==========================================================================
    // Toggle Guest Count selection based on RSVP attendance
    rsvpStatus.addEventListener("change", () => {
        if (rsvpStatus.value === "Hadir") {
            guestCountGroup.style.display = "flex";
        } else {
            guestCountGroup.style.display = "none";
        }
    });

    // Load initial messages from localStorage
    const loadWishes = () => {
        const wishes = JSON.parse(localStorage.getItem("wedding_wishes")) || [];
        ucapanCountEl.textContent = wishes.length;
        
        if (wishes.length === 0) {
            guestbookList.innerHTML = `
                <div class="guestbook-empty text-center">
                    <i class="fa-solid fa-message-slash empty-icon"></i>
                    <p>Belum ada ucapan. Jadilah yang pertama memberikan doa restu!</p>
                </div>
            `;
            return;
        }

        // Render each wish card
        guestbookList.innerHTML = wishes.map(wish => {
            const dateStr = new Date(wish.timestamp).toLocaleString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });
            const statusClass = wish.status === "Hadir" ? "badge-hadir" : "badge-tidak-hadir";
            const guestCountStr = wish.status === "Hadir" ? ` (${wish.guests} Tamu)` : "";
            
            return `
                <div class="wish-card">
                    <div class="wish-header">
                        <span class="wish-name">${sanitizeHTML(wish.name)}</span>
                        <span class="badge-status ${statusClass}">${wish.status}${guestCountStr}</span>
                    </div>
                    <p class="wish-text">${sanitizeHTML(wish.message)}</p>
                    <span class="wish-time">${dateStr}</span>
                </div>
            `;
        }).join("");
    };

    // Sanitize user inputs to avoid XSS injections
    const sanitizeHTML = (text) => {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    };

    // RSVP form submission
    rsvpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const name = document.getElementById("form-name").value.trim();
        const status = rsvpStatus.value;
        const guests = status === "Hadir" ? parseInt(document.getElementById("form-guests").value) : 0;
        const message = document.getElementById("form-message").value.trim();
        
        if (!name || !status || !message) return;

        const newWish = {
            id: Date.now(),
            name,
            status,
            guests,
            message,
            timestamp: new Date().toISOString()
        };

        // Fetch existing wishes, append new one, and save back
        const wishes = JSON.parse(localStorage.getItem("wedding_wishes")) || [];
        wishes.unshift(newWish); // Insert at the beginning of the list
        localStorage.setItem("wedding_wishes", JSON.stringify(wishes));

        // Toast success message
        showToast("Konfirmasi & doa restu berhasil dikirim!");

        // Reset Form
        rsvpForm.reset();
        guestCountGroup.style.display = "none";
        
        // Reload wishes board
        loadWishes();
    });

    // Initialize wishes board
    loadWishes();

    // ==========================================================================
    // 6. GALLERY LIGHTBOX MODAL LOGIC
    // ==========================================================================
    const galleryImages = document.querySelectorAll(".gallery-img");
    const lightboxModal = document.getElementById("lightbox-modal");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxClose = document.getElementById("lightbox-close");
    const lightboxPrev = document.getElementById("lightbox-prev");
    const lightboxNext = document.getElementById("lightbox-next");

    let currentPhotoIndex = 0;
    const photoSources = [];

    // Map all pre-wedding photo source URLs
    galleryImages.forEach((img, index) => {
        photoSources.push(img.src);
        img.addEventListener("click", () => {
            currentPhotoIndex = index;
            openLightbox(photoSources[currentPhotoIndex]);
        });
    });

    const openLightbox = (src) => {
        lightboxImg.src = src;
        lightboxModal.classList.add("active");
        lightboxModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden"; // Prevent background scroll
    };

    const closeLightbox = () => {
        lightboxModal.classList.remove("active");
        lightboxModal.setAttribute("aria-hidden", "true");
        // Keep body scroll unlocked ONLY if invitation cover is unlocked too
        if (coverOverlay.classList.contains("unlocked")) {
            document.body.style.overflow = "auto";
        }
    };

    const showNextPhoto = () => {
        currentPhotoIndex = (currentPhotoIndex + 1) % photoSources.length;
        lightboxImg.src = photoSources[currentPhotoIndex];
    };

    const showPrevPhoto = () => {
        currentPhotoIndex = (currentPhotoIndex - 1 + photoSources.length) % photoSources.length;
        lightboxImg.src = photoSources[currentPhotoIndex];
    };

    lightboxClose.addEventListener("click", closeLightbox);
    lightboxNext.addEventListener("click", showNextPhoto);
    lightboxPrev.addEventListener("click", showPrevPhoto);

    // Close lightbox if user clicks overlay backdrop outside the photo frame
    lightboxModal.addEventListener("click", (e) => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });

    // Keyboard support for Lightbox modal
    document.addEventListener("keydown", (e) => {
        if (lightboxModal.classList.contains("active")) {
            if (e.key === "Escape") closeLightbox();
            if (e.key === "ArrowRight") showNextPhoto();
            if (e.key === "ArrowLeft") showPrevPhoto();
        }
    });

    // ==========================================================================
    // 7. TOAST NOTIFICATION LOGIC
    // ==========================================================================
    const showToast = (message) => {
        toast.textContent = message;
        toast.classList.add("show");
        
        setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    };

    // ==========================================================================
    // 8. ADD TO CALENDAR EVENT REDIRECTION
    // ==========================================================================
    const addCalendarBtn = document.getElementById("add-calendar-btn");
    addCalendarBtn.addEventListener("click", () => {
        const title = encodeURIComponent("Pernikahan Margareta & Yoga");
        const details = encodeURIComponent("Menghadiri pawiwahan / pernikahan suci Margareta & Yoga. Mohon doa restu.");
        const location = encodeURIComponent("Gedung Sasana Kriya, Taman Mini Indonesia Indah (TMII), Jakarta Timur");
        
        // Dates format: YYYYMMDDTHHMMSSZ (UTC format)
        // Saturday, 17 Oct 2026 at 08:00 WIB (01:00 UTC) to 14:00 WIB (07:00 UTC)
        const dates = "20261017T010000Z/20261017T070000Z";
        
        const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}&sf=true&output=xml`;
        
        window.open(googleCalendarUrl, "_blank");
    });
});

// ==========================================================================
// 9. COPY CLIPBOARD FUNCTION (GLOBAL EXPOSURE FOR CARD ONCLICK INLINE ATTR)
// ==========================================================================
function copyToClipboard(elementId, button) {
    const textToCopy = document.getElementById(elementId).textContent;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        const originalText = button.innerHTML;
        button.innerHTML = `<i class="fa-solid fa-check"></i> Disalin!`;
        button.style.backgroundColor = "#d4af37";
        button.style.color = "#130305";
        
        // Show Toast Notification
        const toast = document.getElementById("toast");
        toast.textContent = "Nomor Rekening berhasil disalin!";
        toast.classList.add("show");
        
        setTimeout(() => {
            button.innerHTML = originalText;
            button.style.backgroundColor = "";
            button.style.color = "";
            toast.classList.remove("show");
        }, 2000);
    }).catch(err => {
        console.error("Gagal menyalin teks: ", err);
    });
}
window.copyToClipboard = copyToClipboard; // Bind to window for inline HTML onclick calls
