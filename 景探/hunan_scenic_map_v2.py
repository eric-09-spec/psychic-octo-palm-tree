import json
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Polygon
from matplotlib.collections import PatchCollection

# 设置Matplotlib支持中文
plt.rcParams['font.sans-serif'] = ['SimHei']  # 用来正常显示中文标签
plt.rcParams['axes.unicode_minus'] = False  # 用来正常显示负号

# 加载湖南地图GeoJSON文件
def load_hunan_map():
    try:
        with open('data/hunan.json', 'r', encoding='utf-8') as f:
            hunan_data = json.load(f)
        return hunan_data
    except Exception as e:
        print(f"加载地图文件失败: {e}")
        # 返回一个简化的湖南轮廓数据作为备选
        simplified_data = {
            "type": "FeatureCollection",
            "features": [{
                "type": "Feature",
                "geometry": {
                    "type": "Polygon",
                    "coordinates": [[
                        [110.0, 26.0], [111.0, 26.0], [112.0, 26.5], [113.0, 27.0],
                        [114.0, 28.0], [113.5, 29.0], [112.5, 29.5], [111.5, 29.0],
                        [110.5, 28.0], [110.0, 27.0], [110.0, 26.0]
                    ]]
                }
            }]
        }
        return simplified_data

# 准备景点数据
def prepare_attractions():
    attractions = [
        {"name": "桃花源景区", "lon": 111.47, "lat": 28.83},
        {"name": "凤凰古城", "lon": 109.60, "lat": 27.95},
        {"name": "岳麓书院", "lon": 112.94, "lat": 28.18},
        {"name": "橘子洲", "lon": 112.57, "lat": 28.10},
        {"name": "岳阳楼", "lon": 113.09, "lat": 29.38}
    ]
    return attractions

# 绘制湖南地图
def plot_hunan_map(ax, hunan_data):
    patches = []
    
    # 提取GeoJSON中的多边形数据
    for feature in hunan_data['features']:
        geometry = feature['geometry']
        
        # 处理多边形
        if geometry['type'] == 'Polygon':
            coords = geometry['coordinates']
            for coord in coords:
                polygon = Polygon(coord, closed=True)
                patches.append(polygon)
        
        # 处理多多边形
        elif geometry['type'] == 'MultiPolygon':
            for polygon_coords in geometry['coordinates']:
                for coord in polygon_coords:
                    polygon = Polygon(coord, closed=True)
                    patches.append(polygon)
    
    # 创建多边形集合并设置样式
    p = PatchCollection(patches, alpha=1.0)
    p.set_facecolor('#E0F7FA')  # 淡青色填充
    p.set_edgecolor('#2E7D32')  # 深绿色边界
    p.set_linewidth(1.2)        # 边界宽度
    ax.add_collection(p)
    
    # 设置坐标轴范围以显示整个地图
    if patches:
        ax.autoscale_view()

# 添加景点标记和名称
def add_attractions(ax, attractions):
    lons = [attraction['lon'] for attraction in attractions]
    lats = [attraction['lat'] for attraction in attractions]
    names = [attraction['name'] for attraction in attractions]
    
    # 绘制红色圆形标记
    scatter = ax.scatter(lons, lats, s=80, c='red', alpha=1.0, zorder=5)
    
    # 在标记旁添加景点名称
    for i, name in enumerate(names):
        ax.text(lons[i] + 0.1, lats[i], name, fontsize=10, color='black', 
                verticalalignment='center', zorder=6)

# 美化图表
def beautify_plot(fig, ax):
    # 添加标题
    fig.suptitle('湖南景点分布', fontsize=16, fontweight='bold', y=0.95)
    
    # 隐藏坐标轴刻度和边框
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_frame_on(False)
    
    # 调整布局
    plt.tight_layout(rect=[0, 0, 1, 0.92])

# 主函数
def main():
    # 创建图表
    fig, ax = plt.subplots(figsize=(10, 10))
    
    # 执行各个步骤
    hunan_data = load_hunan_map()
    attractions = prepare_attractions()
    plot_hunan_map(ax, hunan_data)
    add_attractions(ax, attractions)
    beautify_plot(fig, ax)
    
    # 显示和保存图表
    plt.savefig('hunan_scenic_distribution_v2.png', dpi=300, bbox_inches='tight')
    print("湖南景点分布地图已生成并保存为 'hunan_scenic_distribution_v2.png'")
    plt.show()

if __name__ == "__main__":
    main()