const flyingNumberEffectConfig = {
    textVariants: {
        default: {
            fontSize: '60px',
            fontFamily: 'Benbow_Regular',
            color: '#e86ad7',
            stroke: '#462241',
            strokeThickness: 4,
            origin: {
                x: 0.5,
                y: 0.5
            }
        },

        x2: {
            fontSize: '60px',
            fontFamily: 'Benbow_Regular',
            color: '#ebd809',
            stroke: '#707e09',
            strokeThickness: 4,
            origin: {
                x: 0.5,
                y: 0.5
            }
        },
        danger: {
            fontSize: '80px',
            fontFamily: 'Benbow_Regular',
            color: '#ff0000',
            stroke: '#1d0303',
            strokeThickness: 5,
            origin: {
                x: 0.5,
                y: 0.5
            }
        },

    },

    animation: {
        duration: 800,
        distance: 120,
        offsetY: -20,
        ease: 'Cubic.Out',
        startAlpha: 1,
        endAlpha: 0
    },

    depth: 30,

    defaultVariant: 'default',

    formatValue: (value) => `+${value}`
};