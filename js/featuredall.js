document.getElementById("currentYear").innerText = new Date().getFullYear();

async function fetchGuideData() {
    const guideContainer = document.getElementById('featured');

    const apiUrl = 'https://cdn.weatherranch.com/streams';
    const featuredUrl = 'https://cdn.weatherranch.com/streams/featured';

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
            const imageName = `${channel.key}.png`;
            const lnk = channel.status === "Online" ? channel.link : "#";

            const guideItem = `
                <a class="channel-ql ${channel.status}" href="/watch?v=${channel.key}">
                    <div class="chql" style="background-image: url('https://cdn.weatherranch.com/assets/${channel.key}/banner.png');">
                        <div class="chql-cover">
                            <h2 class="chql-label">${data[channel.key].display_name}</h2>
                        </div>
                    </div>
                </a>
            `;
            guideContainer.innerHTML += guideItem;
        };
    } catch (error) {
        console.error('Error fetching guide data:', error);
        guideContainer.innerHTML = '<p>Failed to load featured channels.</p>';
    }
}
fetchGuideData();
