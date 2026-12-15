import SiteSettings from '../models/SiteSettings.js'
import { DEFAULT_SETTINGS } from '../constants/index.js'
import { asyncHandler, ok, flatten, deepMerge, logActivity } from '../utils/helpers.js'
const read = async () => deepMerge(DEFAULT_SETTINGS, (await SiteSettings.findOne({ key: 'site' }).lean())?.data)
const write = async (patch, req, action) => { await SiteSettings.findOneAndUpdate({ key: 'site' }, { $set: Object.fromEntries(Object.entries(flatten(patch)).map(([k, v]) => [`data.${k}`, v])) }, { upsert: true, new: true }); logActivity(req, action, 'Settings') }
export const getSite = asyncHandler(async (_req, res) => ok(res, await read()))
export const getEdtech = asyncHandler(async (_req, res) => ok(res, (await read()).edtech))
export const updateSite = asyncHandler(async (req, res) => { await write(req.body, req, 'update-site'); ok(res, await read(), 'Website content updated') })
export const updateEdtech = asyncHandler(async (req, res) => { await write({ edtech: req.body }, req, 'update-edtech'); ok(res, (await read()).edtech, 'EdTech settings updated') })
