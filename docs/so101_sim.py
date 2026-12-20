"""SO-101 模擬練習。只讀取 MuJoCo 場景，不連接實體馬達。"""
from pathlib import Path
import math
import mujoco

folder = Path(__file__).resolve().parent / "mujoco_menagerie" / "robotstudio_so101"
print("MuJoCo", mujoco.__version__)
for scene in ("scene.xml", "scene_box.xml"):
    model = mujoco.MjModel.from_xml_path(str(folder / scene))
    data = mujoco.MjData(model)
    print(scene, "致動器數量", model.nu)
    if scene == "scene_box.xml":
        mujoco.mj_resetDataKeyframe(model, data, model.key("pickup").id)
        print("已載入 pickup 起始姿勢。")
    mujoco.mj_forward(model, data)
    start = data.time
    # 每次只改變一個目標角度。MuJoCo 的旋轉關節以弧度表示。
    target = 0.15 if scene == "scene.xml" else 0.0
    data.actuator("shoulder_pan").ctrl[0] = target
    for _ in range(500):
        mujoco.mj_step(model, data)
    actual = data.joint("shoulder_pan").qpos[0]
    if not math.isfinite(actual) or data.time <= start:
        raise RuntimeError("請檢查場景與模擬狀態。")
    print(f"模擬時間 {data.time-start:.3f} 秒，肩部旋轉目標 {target:.3f}，實際角度 {actual:.3f} 弧度")
