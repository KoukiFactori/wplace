import { Transform } from 'node:stream';
import { Console } from 'node:console';

export function table(input) {
    const ts = new Transform({ transform(chunk, enc, cb) { cb(null, chunk) } })
    const logger = new Console({ stdout: ts })
    logger.table(input)
    const table = (ts.read() || '').toString()

    let result = '';
    for (let row of table.split(/[\r\n]+/)) {
        let r = row.replace(/[^┬]*┬/, '┌');
        r = r.replace(/^├─*┼/, '├');
        r = r.replace(/│[^│]*/, '');
        r = r.replace(/^└─*┴/, '└');
        r = r.replace(/'/g, ' ');

        result += `${r}\n`;
    }
    console.log(result);
}

export function forHumans ( seconds ) {
    var levels = [
        [Math.floor(seconds / 31536000), 'years'],
        [Math.floor((seconds % 31536000) / 86400), 'days'],
        [Math.floor(((seconds % 31536000) % 86400) / 3600), 'hours'],
        [Math.floor((((seconds % 31536000) % 86400) % 3600) / 60), 'minutes'],
        [(((seconds % 31536000) % 86400) % 3600) % 60, 'seconds'],
    ];
    var returntext = '';
    for (var i = 0, max = levels.length; i < max; i++) {
        if ( levels[i][0] === 0 ) continue;
        returntext += ' ' + levels[i][0] + ' ' + (levels[i][0] === 1 ? levels[i][1].substr(0, levels[i][1].length-1): levels[i][1]);
    };

    return returntext.trim();
}

const totalPixelsPerLevel = Array.from({ length: 100 }).map((_, level) => Math.ceil(Math.pow(level * Math.pow(30, 0.65), (1/0.65))))
const pixelsToNextLevel = totalPixelsPerLevel.map((_, level) => totalPixelsPerLevel[level + 1] - totalPixelsPerLevel[level])

table(
    Array
        .from({ length: 100 })
        .map((_, i) => ({
            level: i + 1,
            untilNextLevel: pixelsToNextLevel[i],
            totalAtLevelStart: totalPixelsPerLevel[i],
            
            minCharge: 62 + 2*i,
            rechargeTime: forHumans(30 * (62+2*i)),
            
            maxCharge: 62 + 2*i + 5 * Math.floor((totalPixelsPerLevel[i] + 500*i) / 500),
            rechargeTimeMax: forHumans(30 * (62 + 2*i + 5 * Math.floor((totalPixelsPerLevel[i] + 500*i) / 500))),
            
            dropletsAtLevelStart: totalPixelsPerLevel[i] + 500 * i,
            
            estimedTimeToNextLevel: forHumans(30 * pixelsToNextLevel[i]),
            estimedTimeSinceStart: forHumans(30 * (totalPixelsPerLevel[i] || 0))
        })).slice(0, 99)
)