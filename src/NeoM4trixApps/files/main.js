const fileList = document.getElementById('fileList');
        const message = document.getElementById('message');
        const maxFiles = 20;

        function loadFiles() {
            fileList.innerHTML = '';
            for (let i = 0; i < maxFiles; i++) {
                const fileName = localStorage.getItem(`file_${i}`);
                const fileSlot = document.createElement('div');
                fileSlot.className = 'file-slot';
                const input = document.createElement('input');
                input.type = 'text';
                input.value = fileName ? fileName : '';
                input.placeholder = `File ${i + 1}`;
                input.readOnly = true;
                const viewButton = document.createElement('button');
                viewButton.innerText = 'View';
                viewButton.onclick = () => viewFile(i);
                const downloadButton = document.createElement('button');
                downloadButton.innerText = 'Download';
                downloadButton.onclick = () => downloadFile(i);
                const deleteButton = document.createElement('button');
                deleteButton.innerText = 'Delete';
                deleteButton.onclick = () => deleteFile(i);
                fileSlot.appendChild(input);
                fileSlot.appendChild(viewButton);
                fileSlot.appendChild(downloadButton);
                fileSlot.appendChild(deleteButton);
                fileList.appendChild(fileSlot);
            }
        }

        function uploadFile() {
            const fileInput = document.getElementById('fileInput');
            const file = fileInput.files[0];
            if (!file) {
                message.innerText = 'Please select a file to upload.';
                return;
            }
            const reader = new FileReader();
            reader.onload = function(event) {
                const fileContent = event.target.result;
                for (let i = 0; i < maxFiles; i++) {
                    if (!localStorage.getItem(`file_${i}`)) {
                        localStorage.setItem(`file_${i}`, file.name);
                        localStorage.setItem(`fileContent_${i}`, fileContent);
                        message.innerText = `File "${file.name}" uploaded successfully.`;
                        loadFiles();
                        return;
                    }
                }
                message.innerText = 'No available slots to upload the file.';
            };
            reader.readAsText(file);
        }

        function viewFile(index) {
            const fileContent = localStorage.getItem(`fileContent_${index}`);
            if (fileContent) {
                alert(`Content of File ${index + 1}:\n\n${fileContent}`);
            } else {
                message.innerText = 'No file found.';
            }
        }

        function downloadFile(index) {
            const fileName = localStorage.getItem(`file_${index}`);
            const fileContent = localStorage.getItem(`fileContent_${index}`);
            if (fileName && fileContent) {
                const blob = new Blob([fileContent], { type: ' text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                message.innerText = `File "${fileName}" downloaded successfully.`;
            } else {
                message.innerText = 'No file found to download.';
            }
        }

        function deleteFile(index) {
            localStorage.removeItem(`file_${index}`);
            localStorage.removeItem(`fileContent_${index}`);
            loadFiles();
            message.innerText = `File ${index + 1} deleted successfully.`;
        }

        loadFiles();
