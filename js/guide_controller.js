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
                guide_place: value.guide_place,
                display_key: value.display_key,
                icon: `https://cdn.weatherranch.com/assets/${key}/icon.png`,
            }))
            .sort((a, b) => {
                return a.guide_place === b.guide_place ? 0 : a.guide_place < b.guide_place ? -1 : 1;
            })
            .sort((a, b) => {
                return a.status === b.status ? 0 : a.status === "Online" ? -1 : 1;
            });

        guideContainer.innerHTML = "";
        var idx = 0;
        for (const channel of sortedChannels) {
            const imageName = `${channel.key}.png`;
            const lnk = channel.status === "Online" ? channel.link : "#";
            idx++
            const chn = channel.guide_place !== 0 ? channel.guide_place : idx;

            const guideItem = `
            <a href="${lnk}" class="link_${channel.status}">
                <div class="guide-item ${channel.status}">
                    <div class="guide-channel ch_${channel.status}">
                        <img src="https://cdn.weatherranch.com/assets/${channel.key}/icon.png">
                        <h3>${chn}</h3>
                        <h4>${channel.display_key}</h4>
                    </div>
                    <div class="guide-label lb_${channel.status}">
                        <h2>${channel.name}</h2>
                    </div>
                </div>
            </a>
            `;
            guideContainer.innerHTML += guideItem;
            document.getElementById('spinner').style.display = 'none';
            document.getElementById('loading_icon').style.display = 'none';
        };
    } catch (error) {
        console.error('Error fetching guide data:', error);
        guideContainer.innerHTML = `<p>Failed to load guide data.</p>
        <p class="monospace">${error}</p>`;
    }
}
fetchGuideData();
// fetchGuideData();