function generateBadge() {
            const label = document.getElementById('label').value.trim();
            const message = document.getElementById('message').value.trim();
            const color = document.getElementById('color').value.trim();
            const style = document.getElementById('style').value;

            document.getElementById('loading').style.display = 'block';
            document.getElementById('error').style.display = 'none';
            document.getElementById('result').style.display = 'none';

            if (!label || !message || !color) {
                setTimeout(() => {
                    document.getElementById('loading').style.display = 'none';
                    document.getElementById('error').style.display = 'block';
                }, 500);
                return;
            }

            const encodedLabel = encodeURIComponent(label);
            const encodedMessage = encodeURIComponent(message);
            const encodedColor = encodeURIComponent(color);
            const encodedStyle = encodeURIComponent(style);

            const url = `https://img.shields.io/badge/${encodedLabel}-${encodedMessage}-${encodedColor}?style=${encodedStyle}`;


            setTimeout(() => {
                document.getElementById('loading').style.display = 'none';
                document.getElementById('result').style.display = 'block';
                document.getElementById('badge-image').src = url;
                document.getElementById('badge-url').href = url;
                document.getElementById('badge-url').textContent = url;
            }, 500);
        }

        document.getElementById('download-btn').addEventListener('click', function() {
            const badgeUrl = document.getElementById('badge-image').src;
            const link = document.createElement('a');
            link.href = badgeUrl;
            link.download = 'badge.png';
            link.click();
        });
