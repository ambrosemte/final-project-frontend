$(document).ready(function () {
    const API_BASE_URL = 'http://127.0.0.1:8080/api';

    // Camera functionality
    const video = document.getElementById('camera-viewfinder');
    const canvas = document.getElementById('captured-image');
    const ctx = canvas.getContext('2d');
    let currentStream = null;
    let currentMode = 'entry'; // 'entry' or 'exit'


    // Mode selection
    $('#entry-mode-btn').click(function () {
        currentMode = 'entry';
        $(this).addClass('btn-primary').removeClass('btn-outline-primary');
        $('#exit-mode-btn').addClass('btn-outline-danger').removeClass('btn-danger');
        updateModeUI();
    });

    $('#exit-mode-btn').click(function () {
        currentMode = 'exit';
        $(this).addClass('btn-danger').removeClass('btn-outline-danger');
        $('#entry-mode-btn').addClass('btn-outline-primary').removeClass('btn-primary');
        updateModeUI();
    });

    function updateModeUI() {
        if (currentMode === 'entry') {
            $('#reject-entry-btn').show();
            $('#reject-exit-btn').hide();
        } else {
            $('#reject-entry-btn').hide();
            $('#reject-exit-btn').show();
        }
    }

    // Camera functions
    $('#start-btn').click(function () {
        $('.content-section').hide();
        $('#camera-content').show();
        startCamera();
    })

    function startCamera() {
        stopCamera();

        const FRAME_URL = `${API_BASE_URL}/vehicles/entry-scan`;
        $('#camera-viewfinder').attr('src', `${FRAME_URL}?t=${new Date().getTime()}`);
    }

    $('#stop-btn').click(function () {
        $('.content-section').show();
        $('#camera-content').hide();
        stopCamera();
    })
    
    function stopCamera() {
        video.removeAttribute('src');
    }

    // Capture image
    $('#capture-btn').click(function () {
        // Create a temporary image to ensure the latest frame is loaded
        const tempImage = new Image();
        tempImage.src = video.src;

        tempImage.onload = function () {
            canvas.width = tempImage.width;
            canvas.height = tempImage.height;
            ctx.drawImage(tempImage, 0, 0, canvas.width, canvas.height);

            // Show the captured image
            canvas.style.display = 'block';
            $('#no-capture-message').hide();
        };
    });

    function updateVehicleInfo() {
        $.get(`${API_BASE_URL}/vehicles/entry-last`)
            .done(function (data) {
                $('#detected-plate').text(data.plate || '---');
                $('#plate-confidence').text(data.confidence || '---');
            })
            .fail(function (err) {
                $('#detected-plate').text(err.responseText);
                $('#plate-confidence').text('Error');
            });
    }

    // Update every 200ms
    setInterval(updateVehicleInfo, 200);

    $('#reject-entry-btn').click(function () {
        const plate = $('#detected-plate').text();
        logActivity(`Entry for ${plate} was rejected at ${new Date().toLocaleTimeString()}`);

        $.post(`${API_BASE_URL}/entries/reject`, {
            licensePlate: plate,
            type: 'entry',
            timestamp: new Date().toISOString()
        }).then(function () {
            showToast('Entry rejected', 'warning');
        });
    });

    $('#reject-exit-btn').click(function () {
        const plate = $('#detected-plate').text();
        logActivity(`Exit for ${plate} was rejected at ${new Date().toLocaleTimeString()}`);

        $.post(`${API_BASE_URL}/entries/reject`, {
            licensePlate: plate,
            type: 'exit',
            timestamp: new Date().toISOString()
        }).then(function () {
            showToast('Exit rejected', 'warning');
        });
    });


    function logActivity(message) {
        const timestamp = new Date().toLocaleTimeString();
        $('#camera-activity-log').prepend(`
                    <div class="log-entry">
                        <small class="text-muted">${timestamp}</small>
                        <p class="mb-1">${message}</p>
                    </div>
                `);
    }

    // Switch camera (front/back on mobile devices)
    $('#switch-camera').click(function () {
        // This is a simplified version - actual implementation depends on device capabilities
        alert("Camera switching functionality would be implemented here based on device capabilities");
    });

    // Clean up camera when leaving the page
    $(window).on('beforeunload', function () {
        stopCamera();
    });
});