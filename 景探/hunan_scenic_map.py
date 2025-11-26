import json
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Polygon
from matplotlib.collections import PatchCollection

# 设置中文字体
plt.rcParams['font.sans-serif'] = ['SimHei']  # 指定默认字体为黑体
plt.rcParams['axes.unicode_minus'] = False  # 解决保存图像是负号'-'显示为方块的问题

# 读取GeoJSON文件
with open('data/hunan.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# 创建图形
fig, ax = plt.subplots(figsize=(12, 10))
ax.set_aspect('equal')

# 遍历所有特征
for feature in data['features']:
    geometry = feature['geometry']
    
    # 处理MultiPolygon类型
    if geometry['type'] == 'MultiPolygon':
        for polygon in geometry['coordinates']:
            for ring in polygon:
                coords = np.array(ring)
                # 创建多边形
                poly = Polygon(coords, closed=True)
                patches = [poly]
                
                # 创建多边形集合，设置淡青色填充和深绿色边界
                p = PatchCollection(patches, alpha=0.6)
                p.set_facecolor('#E0F7FA')  # 淡青色
                p.set_edgecolor('#2E7D32')  # 深绿色
                p.set_linewidth(1.2)
                
                # 添加到轴
                ax.add_collection(p)

# 景点数据（使用用户提供的精确经纬度）
attractions = [
    {'name': '桃花源景区', 'lat': 28.83, 'lon': 111.47},
    {'name': '凤凰古城', 'lat': 27.95, 'lon': 109.60},
    {'name': '岳麓书院', 'lat': 28.18, 'lon': 112.94},
    {'name': '橘子洲', 'lat': 28.10, 'lon': 112.57},
    {'name': '岳阳楼', 'lat': 29.38, 'lon': 113.09}
]

# 绘制景区红点和标签
for attraction in attractions:
    # 绘制红色圆点标记
    ax.scatter(attraction['lon'], attraction['lat'], 
               c='red', s=80, zorder=5, 
               edgecolor='black', linewidth=1.2)
    # 添加景区名称标签，无边框背景
    ax.text(attraction['lon'], attraction['lat'] + 0.08, 
            attraction['name'], 
            fontsize=10, ha='center', va='bottom', 
            color='black')

# 设置坐标轴范围
lons = []
lats = []
for feature in data['features']:
    geometry = feature['geometry']
    if geometry['type'] == 'MultiPolygon':
        for polygon in geometry['coordinates']:
            for ring in polygon:
                coords = np.array(ring)
                lons.extend(coords[:, 0])
                lats.extend(coords[:, 1])

lon_min, lon_max = min(lons), max(lons)
lat_min, lat_max = min(lats), max(lats)

# 添加边距
margin = 0.2
ax.set_xlim(lon_min - margin, lon_max + margin)
ax.set_ylim(lat_min - margin, lat_max + margin)

# 设置标题
plt.title('湖南景点分布', fontsize=16, fontweight='bold', pad=25)
# 调整标题居中
plt.subplots_adjust(top=0.9)

# 美化图表：移除坐标轴标签
ax.set_xticks([])
ax.set_yticks([])
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
ax.spines['bottom'].set_visible(False)
ax.spines['left'].set_visible(False)

# 调整布局
plt.tight_layout()

# 保存为图片
plt.savefig('hunan_scenic_distribution.png', dpi=300, bbox_inches='tight')
plt.show()

print('湖南景点分布图已生成，保存为 hunan_scenic_distribution.png')