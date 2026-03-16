import ParamsJson from './params.json' with { type: 'json' };
import { readAll } from '../../../db.js';

let StartFunc = async () => {
    return await readAll(ParamsJson.TableName);
};

export { StartFunc };
