import ParamsJson from '../../../CommonFuncs/params.json' with {type: 'json'};
import { validateToken } from '../../../../../db.js';

const StartFunc = async ({ LocalCoumnSecret }) => {
    return await validateToken(ParamsJson.TableName, LocalCoumnSecret);
};

export { StartFunc };
