// comboBar.config.js
const comboBarConfig = {
    position: {
        x: gConfig.pBarYellowBgCoordinates.x,
        y: gConfig.pBarYellowBgCoordinates.y
    },

    textures: {
        background: 'pBarYellowBg',
        fill: 'pBarYellowActive',
        line: 'pBarYellowLine',
        icon: 'multip2CoinIcon'
    },

    depth: {
        background: 1,
        fill: 2,
        line: 3,
        icon: 4,
        mask: 23
    },

    fill: {
        startX: gConfig.pBarYellowBgCoordinates.x - 370,
        maxX: gConfig.pBarYellowBgCoordinates.x - 7,
        stepPerClick: 7
    },

    line: {
        position: {
            x: gConfig.pBarYellowLineCoordinates.x,
            y: gConfig.pBarYellowLineCoordinates.y
        }
    },

    icon: {
        position: {
            x: gConfig.pBarYellowBgCoordinates.x + 190,
            y: gConfig.pBarYellowBgCoordinates.y - 25
        }
    },

    mask: {
        radius: 30
    },

    timing: {
        delayBeforeDecrease: 350,
        fullDecreaseDuration: 4000,
        instantDecreaseDuration: 500
    },

    breathing: {
        duration: 500,
        fromColor: '#CCB335',
        toColor: '#dbff59'
    },

    onStateChange: null
};