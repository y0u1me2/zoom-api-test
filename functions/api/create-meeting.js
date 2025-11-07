/**
 * Cloudflare Pages Function
 * Zoom API를 사용하여 회의를 생성합니다.
 * 
 * Zoom Server-to-Server OAuth 방식을 사용합니다.
 * 
 * 환경 변수 설정 필요:
 * - ZOOM_ACCOUNT_ID: Zoom Account ID
 * - ZOOM_CLIENT_ID: Zoom OAuth App의 Client ID
 * - ZOOM_CLIENT_SECRET: Zoom OAuth App의 Client Secret
 */

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        // 환경 변수 확인
        const accountId = env.ZOOM_ACCOUNT_ID;
        const clientId = env.ZOOM_CLIENT_ID;
        const clientSecret = env.ZOOM_CLIENT_SECRET;

        if (!accountId || !clientId || !clientSecret) {
            return new Response(
                JSON.stringify({ 
                    error: 'Zoom API 설정이 완료되지 않았습니다. ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET을 설정해주세요.' 
                }),
                { 
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }

        // Server-to-Server OAuth로 Access Token 획득
        const accessToken = await getZoomAccessToken(accountId, clientId, clientSecret);

        // Zoom API로 회의 생성
        const meetingData = {
            topic: `회의 - ${new Date().toLocaleString('ko-KR')}`,
            type: 1, // 즉시 시작 회의
            settings: {
                host_video: true,
                participant_video: true,
                join_before_host: false,
                mute_upon_entry: false,
                watermark: false,
                use_pmi: false,
                approval_type: 0, // 자동 승인
                audio: 'both',
                auto_recording: 'none'
            }
        };

        const zoomResponse = await fetch('https://api.zoom.us/v2/users/me/meetings', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(meetingData),
        });

        const meeting = await zoomResponse.json();

        if (!zoomResponse.ok) {
            throw new Error(meeting.message || `Zoom API 호출 실패: ${zoomResponse.status}`);
        }

        return new Response(
            JSON.stringify({
                meeting_id: meeting.id,
                join_url: meeting.join_url,
                start_url: meeting.start_url,
                start_time: meeting.start_time,
                topic: meeting.topic,
            }),
            {
                status: 200,
                headers: { 
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                }
            }
        );

    } catch (error) {
        console.error('Error creating meeting:', error);
        return new Response(
            JSON.stringify({ 
                error: error.message || '회의 생성 중 오류가 발생했습니다.' 
            }),
            { 
                status: 500,
                headers: { 
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                }
            }
        );
    }
}

/**
 * Zoom Server-to-Server OAuth를 사용하여 Access Token 획득
 */
async function getZoomAccessToken(accountId, clientId, clientSecret) {
    // Basic Authentication을 위한 credentials 인코딩
    const credentials = btoa(`${clientId}:${clientSecret}`);

    // OAuth 토큰 요청 (body에 파라미터 전송)
    const tokenResponse = await fetch('https://zoom.us/oauth/token', {
        method: 'POST',
        headers: {
            'Authorization': `Basic ${credentials}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            grant_type: 'account_credentials',
            account_id: accountId,
        }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
        throw new Error(tokenData.error_description || `토큰 획득 실패: ${tokenResponse.status}`);
    }

    return tokenData.access_token;
}

