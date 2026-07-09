const ratingConfig = {
    // Темный фон сцены (создается программно, здесь настройки прозрачности)
    overlayAlpha: 0.7, 
    
    // БЛОК МАСКИ (Управление окном скролла)
    mask: {
        x: 350,       // Глобальная X координата верхнего левого угла маски
        y: 360,       // Глобальная Y координата
        width: 1220,   // Ширина видимой области
        height: 460,  // Высота видимой области
        debug: false  // true - нарисует красный прямоугольник маски для настройки
    },

    bg: {
        x: 960,
        y: 540,
        scale: 1,
        originX: 0.5,
        originY: 0.5,
        key: 'rating_bg'
    },
    item: {
        bg_item: {
            firstItemX: 610,  // Центр первой карточки (относительно маски по X)
            firstItemY: 65,   // Смещение первой карточки сверху
            offsetBetweenItems: 20, // Расстояние между карточками
            scale: 1,
            originX: 0.5,
            originY: 0.5,
            key: 'item_bg',
            normalTint: 0xffffff,       // Стандартный (без изменений текстуры)
            highlightTint: 0xFFFD10, 
        },
        // Координаты текстов теперь ОТНОСИТЕЛЬНО центра карточки (item_bg)
        player_name_text_item: {
            x: -490,
            y: 0,
            originX: 0,
            originY: 0.5,
            fontSize: '40px',
            color: '#bb2475',
            stroke: '#2f0433',
            strokeThickness: 1,
            fontFamily: 'Benbow_Regular',
        },
        player_score_text_item: {
            x: 280,
            y: 0,
            originX: 0,
            originY: 0.5,
            fontSize: '45px',
            color: '#bb2475',
            stroke: '#2f0433',
            strokeThickness: 1,
            fontFamily: 'Benbow_Regular',
        },
        player_position_text_item: {
            x: -550,
            y: 0,
            originX: 0.5,
            originY: 0.5,
            fontSize: '40px',
            color: '#bb2475',
            stroke: '#2f0433',
            strokeThickness: 1,
            fontFamily: 'Benbow_Regular',
        },
        popularity_icon_item: {
            x: 230,
            y: -5,
            scale: 0.9,
            originX: 0.5,
            originY: 0.5,
            key: 'popularityIcon'
        }
    },
    // Глобальные тексты поверх BG
    table_name_text: {
        key: 'rating_table_name',
        x: 960, 
        y: 220, 
        originX: 0.5, 
        originY: 0.5,
        fontSize: '55px', 
        color: '#ffffff', 
        stroke: '#2f0433', 
        strokeThickness: 3, 
        fontFamily: 'Benbow_Regular',
    },
    player_score_text: {
        x: 1300, 
        y: 245, 
        originX: 0, 
        originY: 0.5,
        fontSize: '55px', 
        color: '#ffffff', 
        stroke: '#2f0433', 
        strokeThickness: 3, 
        fontFamily: 'Benbow_Regular',
    },
    player_position_text: {
        key: 'rating_position',
        x: 555, 
        y: 257, 
        originX: 0.5, 
        originY: 0.5,
        fontSize: '40px', 
        color: '#ffffff', 
        stroke: '#2f0433', 
        strokeThickness: 2, 
        fontFamily: 'Benbow_Regular',
    },
    closeButton: {
        x: 1590, 
        y: 300, 
        scale: 1, 
        originX: 0.5, 
        originY: 0.5, 
        key: 'close_button'
    },
    popularity_icon: {
        x: 1260, 
        y: 240, 
        scale: 1, 
        originX: 0.5, 
        originY: 0.5, 
        key: 'popularityIcon'
    }
}