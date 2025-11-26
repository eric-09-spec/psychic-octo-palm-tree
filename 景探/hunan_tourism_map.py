import json
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
from matplotlib.collections import PatchCollection
import numpy as np

# 设置中文字体支持
plt.rcParams['font.sans-serif'] = ['SimHei']  # 用来正常显示中文标签
plt.rcParams['axes.unicode_minus'] = False  # 用来正常显示负号

# 景点数据
tourist_spots = [
    {'name': '桃花源景区', 'coordinates': (111.47, 28.83)},
    {'name': '凤凰古城', 'coordinates': (109.60, 27.95)},
    {'name': '岳麓书院', 'coordinates': (112.94, 28.18)},
    {'name': '橘子洲', 'coordinates': (112.57, 28.10)},
    {'name': '岳阳楼', 'coordinates': (113.09, 29.38)}
]

# 加载GeoJSON文件
def load_hunan_geojson(file_path):
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data
    except Exception as e:
        print(f"加载GeoJSON文件出错: {e}")
        return None

# 绘制湖南地图和景点
def plot_hunan_map(geojson_data):
    # 创建图形
    fig, ax = plt.subplots(1, 1, figsize=(12, 10))
    
    # 设置标题
    plt.title('湖南景点分布', fontsize=16, fontweight='bold', pad=20)
    
    patches = []
    
    # 处理GeoJSON数据并绘制地图
    if geojson_data and 'features' in geojson_data:
        for feature in geojson_data['features']:
            if feature['geometry']['type'] == 'Polygon':
                # 处理Polygon类型
                coordinates = feature['geometry']['coordinates'][0]  # 取外环
                polygon = Polygon(coordinates, closed=True)
                patches.append(polygon)
            elif feature['geometry']['type'] == 'MultiPolygon':
                # 处理MultiPolygon类型
                for polygon_coords in feature['geometry']['coordinates']:
                    coordinates = polygon_coords[0]  # 取外环
                    polygon = Polygon(coordinates, closed=True)
                    patches.append(polygon)
    
    # 创建多边形集合并设置样式
    p = PatchCollection(patches, alpha=1.0)
    p.set_color('#E0F7FA')  # 淡青色填充
    p.set_edgecolor('#2E7D32')  # 深绿色边界
    p.set_linewidth(1.2)
    ax.add_collection(p)
    
    # 绘制景点标记和名称
    for spot in tourist_spots:
        x, y = spot['coordinates']
        # 绘制红色圆形标记
        ax.scatter(x, y, s=80, c='red', edgecolor='black', linewidth=1, zorder=5)
        # 显示景点名称，放在标记右侧
        ax.text(x + 0.1, y, spot['name'], fontsize=10, color='black', 
                va='center', zorder=6)
    
    # 设置轴范围（基于景点坐标粗略估计）
    min_lon = min(spot['coordinates'][0] for spot in tourist_spots) - 0.5
    max_lon = max(spot['coordinates'][0] for spot in tourist_spots) + 0.5
    min_lat = min(spot['coordinates'][1] for spot in tourist_spots) - 0.5
    max_lat = max(spot['coordinates'][1] for spot in tourist_spots) + 0.5
    
    ax.set_xlim(min_lon, max_lon)
    ax.set_ylim(min_lat, max_lat)
    
    # 隐藏坐标轴的刻度和边框
    ax.set_xticks([])
    ax.set_yticks([])
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['bottom'].set_visible(False)
    ax.spines['left'].set_visible(False)
    
    # 设置布局让标题更居中
    plt.tight_layout(rect=[0, 0, 1, 0.97])  # 调整布局，为标题留出空间
    
    # 保存图片
    plt.savefig('hunan_tourism_map.png', dpi=300, bbox_inches='tight')
    print("地图已保存为 'hunan_tourism_map.png'")
    
    # 显示地图
    plt.show()

# 主函数
def main():
    # 加载GeoJSON文件
    geojson_file = 'data/hunan.json'
    geojson_data = load_hunan_geojson(geojson_file)
    
    if geojson_data:
        plot_hunan_map(geojson_data)
    else:
        print("无法加载GeoJSON数据，程序终止。")

if __name__ == "__main__":
    main()