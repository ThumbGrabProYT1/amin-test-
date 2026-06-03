
/* ============================================
   ZYVREN ROBLOX HUB - ALL TOOLS ENGINE
   Complete Calculator & Generator Functions
   ============================================ */

class ToolsEngine {
    constructor() {
        this.toolsList = [];
        this.initTools();
    }

    initTools() {
        this.toolsList = [
            // Calculators
            { id: 'robux-calc', category: 'calculators', name: 'Robux Calculator', icon: '🪙', func: 'robuxCalculator' },
            { id: 'gamepass-calc', category: 'calculators', name: 'Game Pass Profit', icon: '🎫', func: 'gamepassCalculator' },
            { id: 'clothing-calc', category: 'calculators', name: 'Clothing Profit', icon: '👕', func: 'clothingCalculator' },
            { id: 'ugc-calc', category: 'calculators', name: 'UGC Profit', icon: '🎨', func: 'ugcCalculator' },
            { id: 'devex-calc', category: 'calculators', name: 'DevEx Calculator', icon: '💵', func: 'devexCalculator' },
            { id: 'tax-calc', category: 'calculators', name: 'Tax Calculator', icon: '🧮', func: 'taxCalculator' },
            { id: 'server-calc', category: 'calculators', name: 'Server Cost Calculator', icon: '🖥️', func: 'serverCalculator' },
            
            // Generators
            { id: 'username-gen', category: 'generators', name: 'Username Generator', icon: '👤', func: 'usernameGenerator' },
            { id: 'group-gen', category: 'generators', name: 'Group Name Generator', icon: '👥', func: 'groupNameGenerator' },
            { id: 'display-gen', category: 'generators', name: 'Display Name Generator', icon: '✨', func: 'displayNameGenerator' },
            { id: 'game-name-gen', category: 'generators', name: 'Game Name Generator', icon: '🎮', func: 'gameNameGenerator' },
            { id: 'clan-gen', category: 'generators', name: 'Clan Name Generator', icon: '⚔️', func: 'clanNameGenerator' },
            { id: 'bio-gen', category: 'generators', name: 'Bio Generator', icon: '📝', func: 'bioGenerator' },
            { id: 'desc-gen', category: 'generators', name: 'Description Generator', icon: '📄', func: 'descriptionGenerator' },
            { id: 'currency-gen', category: 'generators', name: 'Currency Generator', icon: '💰', func: 'currencyGenerator' },
            { id: 'badge-gen', category: 'generators', name: 'Badge Name Generator', icon: '🏅', func: 'badgeNameGenerator' },
            
            // Idea Tools
            { id: 'idea-gen', category: 'idea-tools', name: 'Idea Generator', icon: '💡', func: 'ideaGenerator' },
            { id: 'update-gen', category: 'idea-tools', name: 'Update Idea Generator', icon: '🔄', func: 'updateIdeaGenerator' },
            { id: 'event-gen', category: 'idea-tools', name: 'Event Generator', icon: '🎉', func: 'eventGenerator' },
            { id: 'challenge-gen', category: 'idea-tools', name: 'Challenge Generator', icon: '🏆', func: 'challengeGenerator' },
        ];
    }

    getToolById(id) {
        return this.toolsList.find(t => t.id === id);
    }

    getToolsByCategory(category) {
        return category === 'all' ? this.toolsList : this.toolsList.filter(t => t.category === category);
    }

    // ========== CALCULATOR FUNCTIONS ==========
    
    robuxCalculator(robux) {
        const rate = 0.0035;
        const usd = robux * rate;
        const afterTax = usd * 0.7;
        return {
            usd: usd.toFixed(2),
            afterTax: afterTax.toFixed(2),
            robux: robux,
            rate: rate
        };
    }

    devexCalculator(robux) {
        const minimumPayout = 30000;
        const rate = 0.0035;
        
        if (robux < minimumPayout) {
            return {
                usd: '0.00',
                eligible: false,
                message: `Minimum ${minimumPayout.toLocaleString()} Robux required`,
                robux: robux
            };
        }
        
        const usd = robux * rate;
        return {
            usd: usd.toFixed(2),
            eligible: true,
            message: 'Eligible for DevEx payout',
            robux: robux
        };
    }

    taxCalculator(price) {
        const taxRate = 0.30;
        const tax = price * taxRate;
        const received = price - tax;
        return {
            price: price,
            tax: Math.floor(tax),
            received: Math.floor(received),
            taxRate: '30%'
        };
    }

    gamepassCalculator(price, estimatedSales) {
        const taxRate = 0.30;
        const grossRevenue = price * estimatedSales;
        const netRevenue = grossRevenue * (1 - taxRate);
        return {
            price: price,
            sales: estimatedSales,
            gross: grossRevenue,
            net: Math.floor(netRevenue)
        };
    }

    clothingCalculator(price, estimatedSales) {
        const taxRate = 0.30;
        const uploadCost = 10; // Robux cost to upload
        const grossRevenue = price * estimatedSales;
        const netRevenue = grossRevenue * (1 - taxRate) - uploadCost;
        return {
            price: price,
            sales: estimatedSales,
            uploadCost: uploadCost,
            gross: grossRevenue,
            net: Math.floor(netRevenue)
        };
    }

    ugcCalculator(price, estimatedSales) {
        const taxRate = 0.30;
        const platformFee = 0.40; // 40% platform fee for UGC
        const grossRevenue = price * estimatedSales;
        const afterPlatform = grossRevenue * (1 - platformFee);
        const netRevenue = afterPlatform * (1 - taxRate);
        return {
            price: price,
            sales: estimatedSales,
            platformFee: '40%',
            gross: grossRevenue,
            net: Math.floor(netRevenue)
        };
    }

    serverCalculator(serverSize, duration) {
        const prices = {
            small: { robux: 100, players: 10 },
            medium: { robux: 500, players: 25 },
            large: { robux: 1000, players: 50 },
            xl: { robux: 2000, players: 100 }
        };
        
        const config = prices[serverSize] || prices.small;
        const totalCost = config.robux * duration;
        
        return {
            size: serverSize,
            players: config.players,
            costPerMonth: config.robux,
            duration: duration,
            totalCost: totalCost,
            usdEquivalent: (totalCost * 0.0035).toFixed(2)
        };
    }

    // ========== GENERATOR FUNCTIONS ==========
    
    usernameGenerator(style = 'cool') {
        const styles = {
            cool: {
                prefixes: ['Shadow', 'Blade', 'Storm', 'Phoenix', 'Dragon', 'Wolf', 'Frost', 'Thunder', 'Inferno', 'Crystal'],
                suffixes: ['X', 'YT', 'Pro', 'Elite', 'Master', 'King', 'God', '']
            },
            rare: {
                prefixes: ['OG', 'Vintage', 'Classic', 'Original', 'Legacy', 'Retro', 'Prime'],
                suffixes: ['Account', 'Player', 'Gamer', 'User', '']
            },
            gaming: {
                prefixes: ['Pro', 'Elite', 'Master', 'Legend', 'King', 'God', 'Demon', 'Ninja'],
                suffixes: ['Gaming', 'Playz', 'YT', 'Game', 'Win', 'Kill', '']
            },
            funny: {
                prefixes: ['Noob', 'Potato', 'Taco', 'Banana', 'Waffle', 'Pickle', 'Muffin', 'Noodle'],
                suffixes: ['Master', 'Lord', 'King', 'Slayer', 'Destroyer', 'God', '']
            },
            pro: {
                prefixes: ['Competitive', 'Ranked', 'Champion', 'Victor', 'Elite', 'Premier', 'Ultimate'],
                suffixes: ['Pro', 'YT', 'Esports', 'Official', 'TV', '']
            },
            short: {
                prefixes: ['Ace', 'Neo', 'Zed', 'Max', 'Rex', 'Fox', 'Kai', 'Zen', 'Lux', 'Nox'],
                suffixes: ['']
            },
            aesthetic: {
                prefixes: ['Moon', 'Star', 'Crystal', 'Velvet', 'Rose', 'Ocean', 'Sky', 'River', 'Forest', 'Winter'],
                suffixes: ['light', 'shine', 'dream', 'heart', 'soul', 'wave', '']
            }
        };

        const config = styles[style] || styles.cool;
        const prefix = config.prefixes[Math.floor(Math.random() * config.prefixes.length)];
        const suffix = config.suffixes[Math.floor(Math.random() * config.suffixes.length)];
        const number = Math.floor(Math.random() * 999);
        
        return `${prefix}${suffix}${number}`;
    }

    groupNameGenerator() {
        const adjectives = ['Elite', 'Mighty', 'Epic', 'Legendary', 'Ultimate', 'Supreme', 'Royal', 'Mystic'];
        const nouns = ['Warriors', 'Legends', 'Gamers', 'Creators', 'Builders', 'Developers', 'Squad', 'Empire'];
        
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        
        return `${adj} ${noun}`;
    }

    displayNameGenerator() {
        const styles = ['✨', '⚡', '🌟', '💫', '🎯', '🔥'];
        const names = ['Star', 'Pro', 'Ace', 'King', 'Queen', 'Lord', 'Master', 'Sensei'];
        
        const style = styles[Math.floor(Math.random() * styles.length)];
        const name = names[Math.floor(Math.random() * names.length)];
        
        return `${style} ${name} ${style}`;
    }

    gameNameGenerator() {
        const templates = [
            () => `${this.randomWord(['Epic', 'Ultimate', 'Super', 'Mega'])} ${this.randomWord(['World', 'Land', 'Kingdom', 'Realm'])}`,
            () => `${this.randomWord(['Dragon', 'Phoenix', 'Titan', 'Hero'])} ${this.randomWord(['Quest', 'Adventure', 'Legend', 'Story'])}`,
            () => `${this.randomWord(['Dark', 'Light', 'Shadow', 'Mystic'])} ${this.randomWord(['Forces', 'Realms', 'Worlds', 'Dimensions'])}`,
            () => `${this.randomWord(['Speed', 'Power', 'Magic', 'Battle'])} ${this.randomWord(['Simulator', 'Tycoon', 'Arena', 'Zone'])}`,
        ];
        
        return templates[Math.floor(Math.random() * templates.length)]();
    }

    randomWord(words) {
        return words[Math.floor(Math.random() * words.length)];
    }

    clanNameGenerator() {
        const prefixes = ['Shadow', 'Dark', 'Thunder', 'Storm', 'Iron', 'Steel', 'Blood', 'Fire'];
        const suffixes = ['Clan', 'Squad', 'Legion', 'Army', 'Force', 'Order', 'Guild'];
        
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
        
        return `${prefix} ${suffix}`;
    }

    bioGenerator() {
        const bios = [
            "🎮 Roblox enthusiast | Game developer | Follow for cool content!",
            "🌟 Creating amazing Roblox experiences | DM for collabs",
            "⚡ Pro gamer | Builder | Scripter | Add me!",
            "🎯 On a mission to create the best Roblox games!",
            "👑 King/Queen of Roblox | Join my group!",
            "🚀 Exploring new worlds every day | Game developer",
        ];
        
        return bios[Math.floor(Math.random() * bios.length)];
    }

    descriptionGenerator() {
        const descriptions = [
            "Welcome to the ultimate gaming experience! Explore vast worlds, collect rare items, and compete with friends. Regular updates with new content!",
            "Embark on an epic adventure in this action-packed game. Battle monsters, complete quests, and become the strongest player!",
            "Create your own story in this immersive role-playing game. Build, trade, and socialize with millions of players worldwide.",
        ];
        
        return descriptions[Math.floor(Math.random() * descriptions.length)];
    }

    currencyGenerator() {
        const prefixes = ['Star', 'Crystal', 'Gold', 'Diamond', 'Magic', 'Power', 'Energy'];
        const suffixes = ['Coins', 'Gems', 'Shards', 'Tokens', 'Crystals', 'Stones'];
        
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
        
        return `${prefix} ${suffix}`;
    }

    badgeNameGenerator() {
        const adjectives = ['Legendary', 'Epic', 'Ultimate', 'Master', 'Grand', 'Supreme'];
        const achievements = ['Achievement', 'Mastery', 'Victory', 'Champion', 'Conqueror', 'Hero'];
        
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const ach = achievements[Math.floor(Math.random() * achievements.length)];
        
        return `${adj} ${ach}`;
    }

    // ========== IDEA GENERATOR FUNCTIONS ==========
    
    ideaGenerator(category = 'random') {
        const ideas = {
            simulator: [
                "Pet Simulator with evolution system and trading",
                "Mining Simulator with procedurally generated caves",
                "Farming Simulator with crop mutations and rare seeds",
                "Fishing Simulator with legendary fish and boss battles",
                "Training Simulator with martial arts and tournaments",
                "Space Simulator with planet exploration and base building",
            ],
            tycoon: [
                "Restaurant Tycoon with recipe creation and management",
                "Theme Park Tycoon with custom ride designs",
                "Hotel Tycoon with guest satisfaction mechanics",
                "City Tycoon with resource management and disasters",
                "Zoo Tycoon with animal breeding and exhibits",
            ],
            horror: [
                "Haunted Mansion escape with puzzle solving",
                "Survival horror in abandoned hospital",
                "Psychological horror with sanity mechanics",
                "Monster hunting with investigation phases",
                "Zombie apocalypse with base defense",
            ],
            adventure: [
                "Treasure hunting across mysterious islands",
                "Dungeon crawling with procedurally generated levels",
                "Time travel adventure across historical eras",
                "Underwater exploration with submarine upgrades",
                "Sky islands adventure with flying mechanics",
            ],
            rpg: [
                "Class-based RPG with skill trees and crafting",
                "Open world RPG with faction system",
                "Turn-based RPG with monster collection",
                "Action RPG with combo system",
                "Strategy RPG with grid-based combat",
            ],
        };

        if (category === 'random') {
            const categories = Object.keys(ideas);
            category = categories[Math.floor(Math.random() * categories.length)];
        }

        const categoryIdeas = ideas[category] || ideas.simulator;
        const idea = categoryIdeas[Math.floor(Math.random() * categoryIdeas.length)];
        
        return {
            idea: idea,
            category: category,
            difficulty: ['Easy', 'Medium', 'Hard'][Math.floor(Math.random() * 3)]
        };
    }

    updateIdeaGenerator() {
        const updates = [
            "Add a new boss battle with unique mechanics",
            "Introduce a trading system between players",
            "Add daily quests with rotating rewards",
            "Create a battle pass with exclusive items",
            "Add new character customization options",
            "Introduce guild/clan system with wars",
            "Add seasonal event with limited items",
            "Create a prestige/rebirth system",
            "Add vehicle system with upgrades",
            "Introduce pet system with evolution",
        ];
        
        return updates[Math.floor(Math.random() * updates.length)];
    }

    eventGenerator() {
        const events = [
            { name: "Double XP Weekend", type: "Bonus" },
            { name: "Treasure Hunt", type: "Exploration" },
            { name: "Boss Rush", type: "Combat" },
            { name: "Build Competition", type: "Creative" },
            { name: "Racing Tournament", type: "Competition" },
            { name: "Mystery Gift Drop", type: "Reward" },
            { name: "Zombie Invasion", type: "Survival" },
            { name: "Talent Show", type: "Social" },
        ];
        
        return events[Math.floor(Math.random() * events.length)];
    }

    challengeGenerator() {
        const challenges = [
            "Complete the obby without dying once",
            "Collect 1000 coins in one session",
            "Defeat the boss using only starter weapons",
            "Build a house in under 10 minutes",
            "Reach level 50 without using any power-ups",
            "Trade your way from common to legendary item",
            "Complete all quests in reverse order",
            "Win 5 PvP matches in a row",
            "Find all hidden easter eggs in the map",
            "Speedrun the game in under 30 minutes",
        ];
        
        return challenges[Math.floor(Math.random() * challenges.length)];
    }

    // ========== GAME IDEAS DATABASE (100+) ==========
    generateGameIdeas() {
        const ideas = [];
        const categories = ['Simulator', 'Tycoon', 'Horror', 'Adventure', 'RPG', 'Fighting', 'Survival', 'Anime', 'Fantasy', 'Military'];
        const difficulties = ['Easy', 'Medium', 'Hard'];
        
        const ideaTemplates = [
            "Create a {category} game where players {action} to {goal}",
            "Build an immersive {category} experience with {feature}",
            "Design a {category} world featuring {element}",
            "Develop a {category} adventure with {mechanic}",
        ];

        for (let i = 1; i <= 100; i++) {
            const category = categories[i % categories.length];
            const difficulty = difficulties[i % 3];
            
            const actions = {
                Simulator: ['collect pets', 'mine resources', 'train skills', 'hatch eggs'],
                Tycoon: ['build structures', 'manage resources', 'upgrade equipment', 'hire workers'],
                Horror: ['survive nights', 'solve mysteries', 'escape monsters', 'investigate clues'],
                Adventure: ['explore worlds', 'complete quests', 'discover secrets', 'defeat bosses'],
                RPG: ['level up', 'craft items', 'join guilds', 'learn spells'],
                Fighting: ['master combos', 'compete in tournaments', 'unlock fighters', 'train techniques'],
                Survival: ['gather resources', 'build shelters', 'craft tools', 'survive elements'],
                Anime: ['unlock powers', 'train abilities', 'form teams', 'battle villains'],
                Fantasy: ['cast spells', 'ride dragons', 'explore kingdoms', 'forge weapons'],
                Military: ['complete missions', 'rank up', 'command squads', 'deploy strategies'],
            };

            const action = actions[category]?.[i % 4] || 'play';
            
            ideas.push({
                id: i,
                title: `${category} Game Concept #${i}`,
                description: ideaTemplates[i % 4]
                    .replace('{category}', category.toLowerCase())
                    .replace('{action}', action)
                    .replace('{goal}', 'achieve victory')
                    .replace('{feature}', 'unique mechanics')
                    .replace('{element}', 'dynamic environments')
                    .replace('{mechanic}', 'innovative gameplay'),
                category: category,
                difficulty: difficulty
            });
        }

        return ideas;
    }
}

// Create global instance
const toolsEngine = new ToolsEngine();

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ToolsEngine;
}