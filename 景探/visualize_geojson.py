import json
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Polygon
from matplotlib.collections import PatchCollection

# 读取GeoJSON文件
with open('湖南省.geojson', 'r', encoding='utf-8') as f:
    data = json.load(f)

# 创建图形
fig, ax = plt.subplots(figsize=(12, 10))
ax.set_aspect('equal')

# 遍历所有特征
for feature in data['features']:
    geometry = feature['geometry']
    properties = feature['properties']
    
    # 获取城市名称
    city_name = properties['name']
    
    # 处理MultiPolygon类型
    if geometry['type'] == 'MultiPolygon':
        for polygon in geometry['coordinates']:
            # GeoJSON的坐标格式是[经度, 纬度]，需要转换为[纬度, 经度]用于matplotlib
            # 注意：这里可能需要调整，因为matplotlib的坐标系与地理坐标系可能有差异
            for ring in polygon:
                coords = np.array(ring)
                # 提取经纬度
                lons = coords[:, 0]
                lats = coords[:, 1]
                
                # 创建多边形
                poly = Polygon(coords, closed=True)
                patches = [poly]
                
                # 创建多边形集合
                p = PatchCollection(patches, alpha=0.6)
                
                # 随机颜色
                color = np.random.rand(3,)
                p.set_facecolor(color)
                p.set_edgecolor('black')
                p.set_linewidth(0.5)
                
                # 添加到轴
                ax.add_collection(p)
    
    # 在城市中心添加标签
    center = properties.get('center', [0, 0])
    ax.text(center[0], center[1], city_name, fontsize=8, ha='center', va='center')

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
margin = 0.1
ax.set_xlim(lon_min - margin, lon_max + margin)
ax.set_ylim(lat_min - margin, lat_max + margin)

# 设置标题
plt.title('湖南省地图可视化')

# 添加五个景区的红点标识和名称标签
# 景区数据（根据地图范围估算的大致坐标）
attractions = [
    {'name': '橘子洲', 'lon': (lon_min + lon_max) * 0.65, 'lat': (lat_min + lat_max) * 0.7},
    {'name': '岳阳楼', 'lon': (lon_min + lon_max) * 0.85, 'lat': (lat_min + lat_max) * 0.6},
    {'name': '岳麓书院', 'lon': (lon_min + lon_max) * 0.62, 'lat': (lat_min + lat_max) * 0.72},
    {'name': '凤凰古城', 'lon': (lon_min + lon_max) * 0.25, 'lat': (lat_min + lat_max) * 0.75},
    {'name': '桃花源景区', 'lon': (lon_min + lon_max) * 0.55, 'lat': (lat_min + lat_max) * 0.65}
]

# 绘制景区红点和标签
for attraction in attractions:
    # 绘制红点
    ax.scatter(attraction['lon'], attraction['lat'], c='red', s=100, zorder=5, edgecolor='black', linewidth=1)
    # 添加景区名称标签
    ax.text(attraction['lon'], attraction['lat'] + 0.05, attraction['name'], 
            fontsize=10, ha='center', va='bottom', fontweight='bold', 
            bbox=dict(facecolor='white', alpha=0.7, edgecolor='none', boxstyle='round,pad=0.3'))

# 保存为图片
plt.savefig('hunan_map_visualization.png', dpi=300, bbox_inches='tight')
plt.close()

print('地图可视化已完成，保存为 hunan_map_visualization.png')

# 生成简单的HTML来展示地图
html_content = f'''
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>湖南省地图可视化</title>
    <style>
        body {{
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }}
        .container {{
            max-width: 1200px;
            margin: 0 auto;
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }}
        h1 {{
            color: #333;
            text-align: center;
        }}
        .map-container {{
            text-align: center;
            margin: 20px 0;
        }}
        .map-container img {{
            max-width: 100%;
            height: auto;
        }}
        .geojson-info {{
            margin-top: 30px;
        }}
        h2 {{
            color: #666;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
        }}
        pre {{
            background-color: #f8f8f8;
            padding: 15px;
            border-radius: 5px;
            overflow-x: auto;
            white-space: pre-wrap;
            word-wrap: break-word;
        }}
    </style>
</head>
<body>
    <div class="container">
        <h1>湖南省地图可视化</h1>
        <div class="map-container">
            <img src="hunan_map_visualization.png" alt="湖南省地图">
        </div>
        <div class="geojson-info">
            <h2>GeoJSON数据信息</h2>
            <p>数据包含 {len(data['features'])} 个地理特征</p>
            <h3>包含的城市：</h3>
            <ul>
                {''.join([f'<li>{feature["properties"]["name"]}</li>' for feature in data['features']])}
            </ul>
        </div>
    </div>
</body>
</html>
'''

# 保存HTML文件
with open('view_hunan_map.html', 'w', encoding='utf-8') as f:
    f.write(html_content)

print('HTML查看器已生成，文件名为 view_hunan_map.html')