document.getElementById("currentYear").innerText = new Date().getFullYear();

async function fetchGuideData() {
    const guideContainer = document.getElementById('guide');

    const apiUrl = 'https://cdn.weatherranch.com/streams';

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        const sortedChannels = Object.entries(data)
            .map(([key, value]) => ({
                key,
                name: value.display_name,
                link: `/watch?v=${key}`,
                status: value.status,
            }))
            .sort((a, b) => {
                return a.status === b.status ? 0 : a.status === "Online" ? -1 : 1;
            });

        guideContainer.innerHTML = "";
        for (const channel of sortedChannels) {
            const lnk = channel.status === "Online" ? channel.link : "#";

            const guideItem = `
                <div class="guide-item ${channel.status}" style="background-image: url(https://cdn.weatherranch.com/assets/${channel.key}/banner.png);">
                    <a href="${lnk}" class="link_${channel.status}">
                        <div class="guide-channel">
                            <h3 class="guide-program">${channel.name}</h3>
                        </div>
                    </a>
                </div>
            `;
            guideContainer.innerHTML += guideItem;
            document.getElementById('spinner').style.display = 'none';
        };
    } catch (error) {
        console.error('Error fetching guide data:', error);
        guideContainer.innerHTML = `<p>Failed to load guide data.</p><br>${error}`;
    }
}
fetchGuideData();
