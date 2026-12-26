import pose from './pose.json'

// [elbow angle, shoulder x/y, elbow x/y, wrist x/y] at 60 fps.
// Boundaries are maxima of the smoothed angle between successive curls.
export { pose }
export const boundaries = [257, 422, 586, 740, 906]
