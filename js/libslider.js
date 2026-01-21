const changeEvent = new Event("changedElsewhere");

function dragEvent(dragNode, trackNode, inputNode, initWidth, rangeWidth) {
    let origin, start, offset, lastMouse;
    start = initWidth;
    function dragStart(e) {
        e.clientX = e.clientX || e.touches[0].clientX;
        origin = e.clientX;
        lastMouse = e.clientX;

        document.addEventListener('mousemove', drag);
        dragNode.addEventListener('touchmove', drag);
        document.addEventListener('mouseup', dragEnd);
        document.addEventListener('touchend', dragEnd);
    }
    function drag(e) {
        e.clientX = e.clientX || e.touches[0].clientX;
        lastMouse = e.clientX;
        let offsetfake = origin - e.clientX;
        const simulatedValue = Number(inputNode.min + (((start - offsetfake) / rangeWidth) * (inputNode.max - inputNode.min)));
        if (simulatedValue >= inputNode.min && simulatedValue <= inputNode.max) {
            offset = origin - e.clientX;
            trackNode.style.width = (start - offset) + 'px';
            inputNode.setAttribute('value', simulatedValue);
        } else if (simulatedValue > inputNode.max) {
            trackNode.style.width = rangeWidth + 'px';
            inputNode.setAttribute('value', inputNode.max);
        } else if (simulatedValue < inputNode.min) {
            trackNode.style.width = '0px';
            inputNode.setAttribute('value', inputNode.min);
        }
        inputNode.dispatchEvent(changeEvent);
    }
    function dragEnd() {
        if (origin !== lastMouse) {
            start = (start - offset);
        }
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('mouseup', dragEnd);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('touchend', dragEnd);
    }

    dragNode.addEventListener('mousedown', dragStart);
    dragNode.addEventListener('touchstart', dragStart);
}

function initializeSlider(range) {
    const inputNode = range.querySelector('input[type="range"]');
    const dragNode = range.querySelector('thumb');
    const trackNode = range.querySelector('rangetrack');
    const initWidth = ((inputNode.value - inputNode.min) / (inputNode.max - inputNode.min)) * Number(range.getAttribute('width'));
    console.log(initWidth);
    dragEvent(dragNode, trackNode, inputNode, initWidth, Number(range.getAttribute('width')));
}

document.addEventListener('DOMContentLoaded', () => {
    const sliders = document.querySelectorAll('range');
    for (const range of sliders) {
        initializeSlider(range);
    }
})