import {
  SET_LOADING,
  SET_STORIES,
  REMOVE_STORY,
  HANDLE_PAGE,
  HANDLE_SEARCH,
  SET_ERROR,
} from './actions'

const reducer = (state, action) => {
  switch (action.type) {
    case SET_LOADING:
      return { ...state, isLoading: true, error: '' }
    case SET_STORIES:
      return {
        ...state,
        isLoading: false,
        error: '',
        hits: Array.isArray(action.payload.hits) ? action.payload.hits : [],
        nbPages: Number(action.payload.nbPages) || 0,
      }
    case SET_ERROR:
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      }
    case REMOVE_STORY:
      return {
        ...state,
        hits: state.hits.filter((story) => story.objectID !== action.payload),
      }
    case HANDLE_SEARCH:
      return { ...state, query: action.payload, page: 0 }
    case HANDLE_PAGE:
      if (state.nbPages <= 0) {
        return state
      }
      if (action.payload === 'inc') {
        let nextPage = state.page + 1
        if (nextPage > state.nbPages - 1) {
          nextPage = 0
        }
        return { ...state, page: nextPage }
      }
      if (action.payload === 'dec') {
        let prevPage = state.page - 1
        if (prevPage < 0) {
          prevPage = state.nbPages - 1
        }
        return { ...state, page: prevPage }
      }
    default:
      throw new Error(`no mathching "${action.type}" action type`)
  }
}
export default reducer
