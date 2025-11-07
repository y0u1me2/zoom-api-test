const createMeetingBtn = document.getElementById('createMeetingBtn');
const resultDiv = document.getElementById('result');
const btnText = document.querySelector('.btn-text');
const btnLoader = document.querySelector('.btn-loader');

createMeetingBtn.addEventListener('click', async () => {
    // 버튼 비활성화 및 로딩 상태
    createMeetingBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline';
    resultDiv.style.display = 'none';

    try {
        // Cloudflare Pages Function 호출
        const response = await fetch('/api/create-meeting', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || '회의 생성에 실패했습니다.');
        }

        // 성공 결과 표시
        resultDiv.className = 'result success';
        resultDiv.innerHTML = `
            <h3>✅ 회의가 성공적으로 생성되었습니다!</h3>
            <p><strong>회의 ID:</strong> ${data.meeting_id}</p>
            <p><strong>회의 URL:</strong></p>
            <a href="${data.join_url}" target="_blank" rel="noopener noreferrer">
                ${data.join_url}
            </a>
            <p style="margin-top: 12px;"><strong>시작 시간:</strong> ${new Date(data.start_time).toLocaleString('ko-KR')}</p>
        `;
        resultDiv.style.display = 'block';

    } catch (error) {
        // 에러 결과 표시
        resultDiv.className = 'result error';
        resultDiv.innerHTML = `
            <h3>❌ 오류가 발생했습니다</h3>
            <p>${error.message}</p>
            <p style="margin-top: 8px; font-size: 12px; color: #999;">
                Zoom API 설정을 확인해주세요.
            </p>
        `;
        resultDiv.style.display = 'block';
    } finally {
        // 버튼 활성화
        createMeetingBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
    }
});

