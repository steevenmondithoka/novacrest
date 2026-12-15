import useApi from './useApi'
import { getServices } from '../services/contentService'
import { archServices } from '../data'
// Services from the API; the built-in list is shown until the database has any.
export default function useServices() { return useApi(getServices, [], archServices) }
