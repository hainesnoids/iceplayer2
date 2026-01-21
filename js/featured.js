document.getElementById("currentYear").innerText = new Date().getFullYear();

async function fetchGuideData() {
    const guideContainer = document.getElementById('featured');

    const apiUrl = 'https://cdn.weatherranch.com/streams';
    const featuredUrl = 'https://cdn.weatherranch.com/streams/featured';

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        const response2 = await fetch(featuredUrl);
        const data2 = await response2.json();

        const featuredItems = Object.values(data2);

        guideContainer.innerHTML = "";
        for (const channel of featuredItems) {
            if (data[channel] == null) return; // skip if there is no channel to begin with
            const imageName = `${channel}.png`;
            const lnk = channel.status === "Online" ? channel.link : "#";

            const guideItem = `
                <a class="channel-ql" href="/watch?v=${channel}">
                    <div class="chql" style="background-image: url('https://cdn.weatherranch.com/assets/${channel}/banner.png');">
                        <div class="chql-cover">
                            <h2 class="chql-label">${data[channel].display_name}</h2>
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
