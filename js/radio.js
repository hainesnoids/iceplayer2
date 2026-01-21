const icecastURL = 'https://icecast.gwes-eas.network';
const icecastMountURL = 'https://icecast.gwes-eas.network';

async function init() {
    let guideItems = '';
    const guideContainer = document.querySelector('.station-selector');
    try {
        let data = await fetch(icecastURL + '/status-json.xsl')
            .then(async (data) => {let l = await data.text(); return JSON.parse(l.replaceAll(': - ,',': "",'))});
        let dataS;
        if (data['icestats'].source['listenurl']) {
            dataS = [data['icestats'].source];
        } else {
            dataS = data['icestats'].source;
        }
        for (let idx = 0; idx < dataS.length; idx++) {
            const itm = dataS[idx];
            const mount = itm['listenurl'].replaceAll(icecastMountURL + '/','');
            guideItems += `<a class="station" href="/listen?v=${mount}">
                        <div class="station-thumbnail">
                            <img class="station-icon" src="/stdata/${mount}/icon.png" onerror="this.src='/img/radio-generic.svg'" alt="${itm['server_name']} Icon">
                        </div>
                        <div class="station-details">
                            <h2 class="station-name">${itm['server_name']}</h2>
                            <h4 class="station-desc">${itm['server_description']}</h4>
                        </div>
                    </a>
                        `
        }
        guideContainer.innerHTML = guideItems;
        document.getElementById('spinner').style.display = 'none';
    } catch(e) {
        console.error('Error fetching guide data:', e);
        guideContainer.innerHTML = `<p>Failed to load guide data.</p>
        <p class="monospace">${e}</p>`;
    }
}

document.addEventListener('DOMContentLoaded', init)