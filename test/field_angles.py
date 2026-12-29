"""Match the previous view angle and apparent framing for summit details.

The terrace, full statue, hall and other sites use the same world poses.
For a detail, translate the aim and the eye together about the new landmark.
"""
def summit_pose(site, key, pose):
    if site != 'mazu':
        return pose
    if key in ('portraitStone', 'carvingStone', 'statueProfile', 'faceBelow',
               'faceEvening', 'faceNight', 'respectful', 'westFace', 'forehead',
               'referenceLow', 'referenceDay', 'referenceHigh', 'face', 'shoulder', 'crown'):
        old, new, scale = 22.839, 23.938, .727
    elif key in ('hands', 'handsSide'):
        old, new, scale = 19, 20.86, .85
    elif key == 'robe':
        old, new, scale = 19.75, 21.45, .85
    else:
        return pose
    result = pose.copy()
    for field in ('position', 'look'):
        x, y, z = pose[field]
        result[field] = [round((x + 38)*scale - 38, 6),
                         round((y - old)*scale + new, 6),
                         round((z + 55.8)*scale - 55.8, 6)]
    return result
