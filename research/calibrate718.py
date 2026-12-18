"""Fit the two side walls against the opposite installation view, 1500 × 911.
Distances are metres. Coordinates use the 717 side of the stair pier as origin.
The image is assumed to have corrected verticals. Requires NumPy and SciPy.
"""
import numpy as np
from scipy.optimize import least_squares
from check718 import rows

fields = [key + axis for key in ("左上", "右上", "右下", "左下") for axis in "XY"]
panels = {r["实景细节编号"]: r for r in rows("denon-studies.csv")}
frames = [("INV 20022", "pier", 2.80, 5.49, [682, 217, 846, 217, 846, 542, 682, 542])]
guess = [0, 3.83]
for row in rows("718-italian.csv"):
    if row["匹配细节"]:
        panel = panels[row["匹配细节"]]
        frames.append((row["馆藏号"], panel["展墙"], float(row["框宽m"]), float(row["框高m"]),
                       [float(panel[k]) for k in fields]))
        guess.extend([float(panel["中心轴位置m"]), float(panel["相对本厅地面中心高m"])])


def residual(params, show=False):
    focal, cx, cy, eye, camera_x, camera_z, side, *stations = params
    out = [(cx - 750) / 35, (cy - 455.5) / 70, (eye - 1.65) / .12,
           (camera_z - .04) / .14, (side - 6.98) / .18]
    for i, (inv, wall, w, h, quad) in enumerate(frames):
        k, y = stations[i * 2:i * 2 + 2]
        error = []
        for j, (a, b) in enumerate(((-1, 1), (1, 1), (1, -1), (-1, -1))):
            if wall == "pier":
                x, z = -4.60, k + a * w / 2
            else:
                sign = 1 if wall == "right" else -1
                x, z = k - sign * a * w / 2, sign * side
            u = cx + focal * (z - camera_z) / (x - camera_x)
            v = cy - focal * (y + b * h / 2 - eye) / (x - camera_x)
            error.extend([u - quad[2*j], v - quad[2*j+1]])
        if inv == "RFML.PE.2020.25.1":
            # The four points circumscribe an oval, not a rectangular panel.
            # Compare the tangents to the perspective projection of the rim.
            a = np.linspace(0, 2*np.pi, 512, endpoint=False)
            depth = k + w/2 * np.cos(a) - camera_x
            uu = cx + focal * (-side - camera_z) / depth
            vv = cy - focal * (y + h/2 * np.sin(a) - eye) / depth
            error = [uu.min()-quad[0], vv.min()-quad[1], uu.max()-quad[4], vv.max()-quad[5]]
        out.extend(error)
        if show:
            print(f"{inv:11s} {wall:5s} station {k:7.3f} height {y:.3f} max {max(map(abs,error)):.2f} px")
    out.extend([(cy + focal * eye / (-4.49 - camera_x) - 606) / 2, stations[0] / .02])
    return out


if __name__ == "__main__":
    fit = least_squares(residual, [1200, 765, 507, 1.65, -24, 0, 6.98] + guess, loss="soft_l1", f_scale=3)
    print("Focal, centre, horizon, eye, camera X and Z, side wall offset", fit.x[:7].round(3))
    residual(fit.x, True)
