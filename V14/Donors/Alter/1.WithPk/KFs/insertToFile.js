import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { alterByPk } from '../../../../../db.js';

const StartFunc = async ({ inPk, inBody }) => {
    return await alterByPk(ParamsJson.TableName, inPk, inBody);
};

export { StartFunc };
