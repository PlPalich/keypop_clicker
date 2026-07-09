const CLICK_DIRECTORY = './assets/UI/shopItems/clicks/';
const SECOND_DIRECTORY = './assets/UI/shopItems/seconds/';
const MILESTONE_DIRECTORY = './assets/UI/shopItems/milestones/';

const shopConfig = {
    x: 1208,
    y: 40,
    background: {
        texture: 'shopBg' // Ключ картинки, которую вы загрузите в preload()
    },
    layout: {
        marginTop: 20,
        marginBottom: 20,
        padding: 15,         
        firstCardX: 15,       
        firstCardY: 20,       
        cardOffset: 0,
        cardTexture: 'shopItemBg',
        buttonTexture: 'buyButton',
        coinTexture: 'coin',
        rewardIcons: {
            per_sec: 'coin',       // Обычная монетка
            per_click: 'coin',     // Обычная монетка
            popularity: 'popularityIcon',           // НОВАЯ ИКОНКА для второй вкладки
            default: 'coin'        // Фолбэк, если тип не найден
        },
        milestoneTarget: {
            x: 938,
            y: 107
        },

        tabTexture: 'btn_tab', // Общая PNG картинка для кнопок вкладок
        tabs: [
            {
                id: 'upgrades', // ID вкладки совпадает с ключом в объекте items ниже
                labelKey: 'tab_upgrades', // Ключ для localeManager
                iconKey: 'coin',
                iconScale: 1,
                x: 170,
                y: 950,
                scale: 1,
                originX: 0.5,
                originY: 0.5,
                textYOffset: 0 // Смещение текста на кнопке таба (как у обычной кнопки)
            },
            {
                id: 'oneTime',
                labelKey: 'tab_onetime',
                iconKey: 'popularityIcon',
                iconScale: 1,
                x: 520,
                y: 950,
                scale: 1,
                originX: 0.5,
                originY: 0.5,
                textYOffset: 0
            }
        ],

        button: {
            x: 530,
            y: 75,
            originX: 0.5, // Центрируем саму кнопку по её координатам
            originY: 0.5
        },
        icon: {
            x: 5,       // Отступ от левого края карточки
            y: 75,       // Отступ сверху (чтобы отцентрировать по вертикали, например)
            scale: 1,    // Масштаб иконки (если иконки слишком большие/маленькие)
            originX: 0,  // Точка привязки (0 = левый край, 0.5 = центр)
            originY: 0.5 // Точка привязки (0.5 = центр по вертикали)
        },
        specialIcon: {
            x: 410,        // Например, повесим в левый верхний угол поверх основной иконки
            y: 75,
            scale: 0.5,
            originX: 0.5,
            originY: 0.5
        },
        priceCoin: {
            x: 470,       // Например, ставим левее текста цены
            y: 75,        
            scale: 0.8,   // Если оригинальная монетка слишком большая
            originX: 0.5,
            originY: 0.5
        },
        rewardCoin: {
            x: 105,        // Координата X монетки награды
            y: 100,        // Координата Y монетки награды
            scale: 0.6,   // Обычно иконка возле мелкого текста чуть меньше
            originX: 0,   // Привязка к левому краю, чтобы было проще выравнивать текст
            originY: 0.5
        },

        text: {
            fontFamily: 'Benbow_Regular',
            name: {
                x: 110,
                y: 40,
                fontSize: '26px',
                color: '#bb2475',
                stroke: '#2f0433',      // Цвет обводки
                strokeThickness: 0      // Толщина обводки
            },
            reward: {
                x: 145,       // Меняйте x для сдвига строки награды по горизонтали
                y: 100,       // Меняйте y для сдвига строки награды по вертикали
                fontSize: '24px',
                color: '#bb2475',
                stroke: '#000000',      // Цвет обводки
                strokeThickness: 1,      // Толщина обводки
                originX: 0,
                originY: 0.5
            },
            price: {
                x: 550,       // Обычно совпадает с x кнопки, если origin 0.5
                y: 75,        // Обычно совпадает с y кнопки
                fontSize: '33px',
                color: '#d7dee9',
                stroke: '#040632',      // Цвет обводки
                strokeThickness: 3,
                originX: 0.5,
                originY: 0.5
            }
        }
    },
    items: {
        upgrades: [
            { id: 'strong_strike',           price: 30,        reward: 1,     rewardType: 'per_click',  priceMultiplier: 1.17 },
            { id: 'little_helper',           price: 80,        reward: 1,     rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'fast_finger',             price: 180,       reward: 2,     rewardType: 'per_click',  priceMultiplier: 1.17 },
            { id: 'auto_strike',             price: 360,       reward: 2,     rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'double_strike',           price: 520,       reward: 3,     rewardType: 'per_click',  priceMultiplier: 1.17 },
            { id: 'hunter_pet',              price: 950,       reward: 5,     rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'precise_aim',             price: 1300,      reward: 5,     rewardType: 'per_click',  priceMultiplier: 1.17 },
            { id: 'on_duty_guards',          price: 2400,      reward: 11,    rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'warm_lightstick',         price: 3200,      reward: 8,     rewardType: 'per_click',  priceMultiplier: 1.16 },
            { id: 'second_line_of_hunters',  price: 5600,      reward: 22,    rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'battle_dance',            price: 7200,      reward: 13,    rewardType: 'per_click',  priceMultiplier: 1.16 },
            { id: 'steady_rhythm',           price: 12500,     reward: 45,    rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'energy_charge',           price: 15500,     reward: 22,    rewardType: 'per_click',  priceMultiplier: 1.16 },
            { id: 'training_hall',           price: 27000,     reward: 95,    rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'sound_strike',            price: 34000,     reward: 36,    rewardType: 'per_click',  priceMultiplier: 1.16 },
            { id: 'watchtower',              price: 60000,     reward: 200,   rewardType: 'per_second', priceMultiplier: 1.16 },

            { id: 'team_strike',             price: 76000,     reward: 58,    rewardType: 'per_click',  priceMultiplier: 1.17 },
            { id: 'magic_barrier',           price: 135000,    reward: 420,   rewardType: 'per_second', priceMultiplier: 1.17 },

            { id: 'bright_stage',            price: 175000,    reward: 95,    rewardType: 'per_click',  priceMultiplier: 1.17 },
            { id: 'distant_hunters',         price: 310000,    reward: 900,   rewardType: 'per_second', priceMultiplier: 1.17 },

            { id: 'boss_mode',               price: 400000,    reward: 155,   rewardType: 'per_click',  priceMultiplier: 1.17 },
            { id: 'nonstop_stage',           price: 720000,    reward: 1900,  rewardType: 'per_second', priceMultiplier: 1.17 },

            { id: 'powerful_final_chord',    price: 930000,    reward: 250,   rewardType: 'per_click',  priceMultiplier: 1.18 },
            { id: 'rapid_response_squad',    price: 1700000,   reward: 4000,  rewardType: 'per_second', priceMultiplier: 1.18 },

            { id: 'demon_slaying_sword',     price: 2200000,   reward: 400,   rewardType: 'per_click',  priceMultiplier: 1.18 },
            { id: 'night_patrol',            price: 4000000,   reward: 8400,  rewardType: 'per_second', priceMultiplier: 1.18 },

            { id: 'combo_strike',            price: 5200000,   reward: 650,   rewardType: 'per_click',  priceMultiplier: 1.18 },
            { id: 'hall_of_battle_glory',    price: 9500000,   reward: 17600, rewardType: 'per_second', priceMultiplier: 1.18 },

            { id: 'star_strike',             price: 12500000,  reward: 1050,  rewardType: 'per_click',  priceMultiplier: 1.18 },
            { id: 'army_of_hunters',         price: 23000000,  reward: 37000, rewardType: 'per_second', priceMultiplier: 1.18 }
        ],

        oneTime: [
            { id: 'first_fan_poster',                 price: 140,         reward: 1,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'social_media_profile',             price: 380,         reward: 1,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'first_fan_club',                   price: 900,         reward: 2,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'logo_merchandise',                 price: 1900,        reward: 2,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'debut_showcase',                   price: 4200,        reward: 3,  rewardType: 'popularity', priceMultiplier: 1, milestone: true, specialIconTexture: "second" },
            { id: 'first_mini_album',                 price: 9000,        reward: 3,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'dance_video',                      price: 19000,       reward: 4,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'music_show',                       price: 42000,       reward: 5,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'magazine_photoshoot',              price: 90000,       reward: 6,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'collaboration_with_another_band',  price: 190000,      reward: 7,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'country_tour',                     price: 400000,      reward: 9,  rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'international_fan_chat',           price: 850000,      reward: 11, rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'special_fan_meet',                 price: 1800000,     reward: 13, rewardType: 'popularity', priceMultiplier: 1, milestone: true, specialIconTexture: "third" },
            { id: 'official_light_stick',             price: 3800000,     reward: 16, rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'new_band_of_the_year_award',       price: 8000000,     reward: 19, rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'big_stadium_concert',              price: 17000000,    reward: 23, rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'movie_about_the_band',             price: 36000000,    reward: 28, rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'fan_festival',                     price: 76000000,    reward: 34, rewardType: 'popularity', priceMultiplier: 1, milestone: true },

            { id: 'world_tour',                       price: 160000000,   reward: 41, rewardType: 'popularity', priceMultiplier: 1, milestone: true },
            { id: 'advertising_campaign',             price: 320000000,   reward: 50, rewardType: 'popularity', priceMultiplier: 1.25, milestone: true, last: true }
        ]
    }
};