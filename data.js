/**
 * 小猫点菜厨房 — 4只可解锁萌猫 + 14种萌系食材贴纸 + 9道成品菜数据
 * 全部采用本地轻量 WebP 透明贴纸，零外链依赖，适配抖音小站
 */

export const CATS = [
  {
    id: 'orange',
    name: '橘宝',
    title: '橘白小奶猫',
    unlockScore: 0,
    tag: '初始萌猫',
    sprites: {
      idle: './assets/cats/orange/idle.webp',
      happy: './assets/cats/orange/happy.webp',
      pout: './assets/cats/orange/pout.webp',
      dizzy: './assets/cats/orange/dizzy.webp'
    }
  },
  {
    id: 'ragdoll',
    name: '奶糖',
    title: '蓝眼小布偶',
    unlockScore: 300,
    tag: '累计300分解锁',
    sprites: {
      idle: './assets/cats/ragdoll/idle.webp',
      happy: './assets/cats/ragdoll/happy.webp',
      pout: './assets/cats/ragdoll/pout.webp',
      dizzy: './assets/cats/ragdoll/dizzy.webp'
    }
  },
  {
    id: 'black',
    name: '煤球',
    title: '厨师小黑猫',
    unlockScore: 700,
    tag: '累计700分解锁',
    sprites: {
      idle: './assets/cats/black/idle.webp',
      happy: './assets/cats/black/happy.webp',
      pout: './assets/cats/black/pout.webp',
      dizzy: './assets/cats/black/dizzy.webp'
    }
  },
  {
    id: 'calico',
    name: '团子',
    title: '草莓三花猫',
    unlockScore: 1200,
    tag: '累计1200分解锁',
    sprites: {
      idle: './assets/cats/calico/idle.webp',
      happy: './assets/cats/calico/happy.webp',
      pout: './assets/cats/calico/pout.webp',
      dizzy: './assets/cats/calico/dizzy.webp'
    }
  }
];

function imgTag(src, alt) {
  return `<img class="sprite-img" src="${src}" alt="${alt}" draggable="false" />`;
}

export const INGREDIENTS = {
  fish: {
    id: 'fish',
    name: '小鱼',
    bg: '#EAF6FF',
    dislikeMood: 'pout',
    dislikeLine: '虽爱吃鱼，但这道不搭喵…',
    dislikeFx: ['❓', '💧', '🐟'],
    img: './assets/food/fish.webp',
    html: imgTag('./assets/food/fish.webp', '小鱼')
  },
  shrimp: {
    id: 'shrimp',
    name: '虾仁',
    bg: '#FFEEE8',
    dislikeMood: 'pout',
    dislikeLine: '虾仁乱入啦！串味了喵~',
    dislikeFx: ['❓', '💦', '🦐'],
    img: './assets/food/shrimp.webp',
    html: imgTag('./assets/food/shrimp.webp', '虾仁')
  },
  chicken: {
    id: 'chicken',
    name: '鸡肉',
    bg: '#FFF2E0',
    dislikeMood: 'pout',
    dislikeLine: '混进鸡肉了，猫猫迷糊…',
    dislikeFx: ['❓', '💧', '🍗'],
    img: './assets/food/chicken.webp',
    html: imgTag('./assets/food/chicken.webp', '鸡肉')
  },
  rice: {
    id: 'rice',
    name: '米饭',
    bg: '#F4F7FD',
    dislikeMood: 'pout',
    dislikeLine: '干巴巴米饭乱入啦呜呜…',
    dislikeFx: ['💦', '❓', '🍚'],
    img: './assets/food/rice.webp',
    html: imgTag('./assets/food/rice.webp', '米饭')
  },
  egg: {
    id: 'egg',
    name: '鸡蛋',
    bg: '#FFF9E4',
    dislikeMood: 'pout',
    dislikeLine: '蛋味串进去啦，委屈喵…',
    dislikeFx: ['💧', '❓', '🥚'],
    img: './assets/food/egg.webp',
    html: imgTag('./assets/food/egg.webp', '鸡蛋')
  },
  milk: {
    id: 'milk',
    name: '牛奶',
    bg: '#ECF6FF',
    dislikeMood: 'dizzy',
    dislikeLine: '奶味串味啦，晕奶了喵~',
    dislikeFx: ['💫', '🌀', '🥛'],
    img: './assets/food/milk.webp',
    html: imgTag('./assets/food/milk.webp', '牛奶')
  },
  pumpkin: {
    id: 'pumpkin',
    name: '南瓜',
    bg: '#FFF1DF',
    dislikeMood: 'pout',
    dislikeLine: '甜南瓜跟这个不搭呀喵！',
    dislikeFx: ['❓', '💧', '🎃'],
    img: './assets/food/pumpkin.webp',
    html: imgTag('./assets/food/pumpkin.webp', '南瓜')
  },
  cheese: {
    id: 'cheese',
    name: '奶酪',
    bg: '#FFF9D8',
    dislikeMood: 'dizzy',
    dislikeLine: '芝士黏住小嘴巴啦喵！',
    dislikeFx: ['💫', '🌀', '🧀'],
    img: './assets/food/cheese.webp',
    html: imgTag('./assets/food/cheese.webp', '奶酪')
  },
  strawberry: {
    id: 'strawberry',
    name: '草莓',
    bg: '#FFE9EF',
    dislikeMood: 'sour',
    dislikeLine: '酸甜甜的配这个好怪喵！',
    dislikeFx: ['💦', '😖', '🍓'],
    img: './assets/food/strawberry.webp',
    html: imgTag('./assets/food/strawberry.webp', '草莓')
  },
  butter: {
    id: 'butter',
    name: '黄油',
    bg: '#FFFCE3',
    dislikeMood: 'dizzy',
    dislikeLine: '太腻啦，小肚肚转圈圈~',
    dislikeFx: ['💫', '🌀', '🧈'],
    img: './assets/food/butter.webp',
    html: imgTag('./assets/food/butter.webp', '黄油')
  },
  honey: {
    id: 'honey',
    name: '蜂蜜',
    bg: '#FFF4DA',
    dislikeMood: 'dizzy',
    dislikeLine: '齁甜齁甜的，头晕晕喵~',
    dislikeFx: ['💫', '🌀', '🍯'],
    img: './assets/food/honey.webp',
    html: imgTag('./assets/food/honey.webp', '蜂蜜')
  },
  seaweed: {
    id: 'seaweed',
    name: '海苔',
    bg: '#E8F7EF',
    dislikeMood: 'spicy',
    dislikeLine: '海苔黏住上颚啦呜呜！',
    dislikeFx: ['💧', '💨', '😿'],
    img: './assets/food/seaweed.webp',
    html: imgTag('./assets/food/seaweed.webp', '海苔')
  },
  lemon: {
    id: 'lemon',
    name: '柠檬',
    bg: '#FFFDE2',
    dislikeMood: 'sour',
    dislikeLine: '呜哇！酸到咪咪眼啦！',
    dislikeFx: ['💦', '😖', '🍋'],
    img: './assets/food/lemon.webp',
    html: imgTag('./assets/food/lemon.webp', '柠檬')
  },
  scallion: {
    id: 'scallion',
    name: '香葱',
    bg: '#EBFBEC',
    dislikeMood: 'spicy',
    dislikeLine: '葱味好冲！熏出眼泪啦！',
    dislikeFx: ['💧', '💨', '😿'],
    img: './assets/food/scallion.webp',
    html: imgTag('./assets/food/scallion.webp', '香葱')
  }
};

export const RECIPES = [
  {
    id: 'pan_fish',
    name: '香煎小鱼',
    ingredients: ['fish', 'butter', 'lemon'],
    isHard: false,
    baseCoins: 30,
    baseScore: 100,
    emoji: '🐟',
    dishHtml: imgTag('./assets/dishes/pan_fish.webp', '香煎小鱼')
  },
  {
    id: 'tuna_onigiri',
    name: '金枪鱼饭团',
    ingredients: ['fish', 'rice', 'seaweed'],
    isHard: false,
    baseCoins: 30,
    baseScore: 100,
    emoji: '🍙',
    dishHtml: imgTag('./assets/dishes/tuna_onigiri.webp', '金枪鱼饭团')
  },
  {
    id: 'milk_pudding',
    name: '牛奶布丁',
    ingredients: ['milk', 'egg', 'honey'],
    isHard: false,
    baseCoins: 30,
    baseScore: 100,
    emoji: '🍮',
    dishHtml: imgTag('./assets/dishes/milk_pudding.webp', '牛奶布丁')
  },
  {
    id: 'shrimp_egg',
    name: '虾仁蒸蛋',
    ingredients: ['shrimp', 'egg', 'scallion'],
    isHard: false,
    baseCoins: 30,
    baseScore: 100,
    emoji: '🦐',
    dishHtml: imgTag('./assets/dishes/shrimp_egg.webp', '虾仁蒸蛋')
  },
  {
    id: 'chicken_pumpkin_soup',
    name: '鸡肉南瓜汤',
    ingredients: ['chicken', 'pumpkin', 'milk'],
    isHard: false,
    baseCoins: 30,
    baseScore: 100,
    emoji: '🍲',
    dishHtml: imgTag('./assets/dishes/chicken_pumpkin_soup.webp', '鸡肉南瓜汤')
  },
  {
    id: 'cheese_chicken_rice',
    name: '奶酪鸡肉饭',
    ingredients: ['cheese', 'chicken', 'rice'],
    isHard: false,
    baseCoins: 30,
    baseScore: 100,
    emoji: '🍛',
    dishHtml: imgTag('./assets/dishes/cheese_chicken_rice.webp', '奶酪鸡肉饭')
  },
  {
    id: 'strawberry_milk',
    name: '草莓牛奶',
    ingredients: ['strawberry', 'milk', 'honey'],
    isHard: false,
    baseCoins: 30,
    baseScore: 100,
    emoji: '🍓',
    dishHtml: imgTag('./assets/dishes/strawberry_milk.webp', '草莓牛奶')
  },
  {
    id: 'seafood_feast',
    name: '海鲜大餐',
    ingredients: ['fish', 'shrimp', 'butter', 'lemon'],
    isHard: true,
    baseCoins: 55,
    baseScore: 180,
    emoji: '👑',
    dishHtml: imgTag('./assets/dishes/seafood_feast.webp', '海鲜大餐')
  },
  {
    id: 'pumpkin_cheese_pie',
    name: '南瓜奶酪派',
    ingredients: ['pumpkin', 'cheese', 'egg', 'butter'],
    isHard: true,
    baseCoins: 55,
    baseScore: 180,
    emoji: '🥧',
    dishHtml: imgTag('./assets/dishes/pumpkin_cheese_pie.webp', '南瓜奶酪派')
  }
];

export const ALL_INGREDIENT_IDS = Object.keys(INGREDIENTS);
export const DARK_DISH_HTML = imgTag('./assets/dishes/dark_dish.webp', '黑暗料理');
