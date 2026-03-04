import { Dimensions } from 'react-native'

const { width, height } = Dimensions.get('window')

const baseWidth = 390
const baseHeight = 844

export const horizontalScale = (size) => (width / baseWidth) * size
export const verticalScale = (size) => (height / baseHeight) * size
export const scale = (size) => horizontalScale(size)
