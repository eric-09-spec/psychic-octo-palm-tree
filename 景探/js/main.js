// 主应用程序入口文件 - 包含兼容性修复
// 兼容性修复：确保Object.assign在所有浏览器中可用
if (typeof Object.assign !== 'function') {
  Object.defineProperty(Object, 'assign', {
    value: function assign(target, varArgs) {
      'use strict';
      if (target === null || target === undefined) {
        throw new TypeError('Cannot convert undefined or null to object');
      }

      const to = Object(target);
      for (let index = 1; index < arguments.length; index++) {
        const nextSource = arguments[index];
        if (nextSource !== null && nextSource !== undefined) {
          for (const nextKey in nextSource) {
            if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) {
              to[nextKey] = nextSource[nextKey];
            }
          }
        }
      }
      return to;
    },
    writable: true,
    configurable: true
  });
}

// 兼容性修复：简化的Promise polyfill检查
if (typeof Promise === 'undefined') {
  // 这里可以添加更完整的Promise polyfill
  console.warn('当前浏览器不支持Promise，部分功能可能受限');
}

// 安全地导入Vue和VueRouter
const { createApp } = window.Vue || {};
const { createRouter, createWebHashHistory } = window.VueRouter || {};

// 导入ECharts - 使用兼容性更强的加载方式
const loadScript = (src) => {
  // 兼容性检测：确保Promise可用
  if (typeof Promise === 'undefined') {
    return {
      then: function(callback) {
        const script = document.createElement('script');
        script.src = src;
        script.onload = function() { callback(); };
        script.onerror = function() { console.error('Script load failed:', src); };
        document.head.appendChild(script);
        return this;
      },
      catch: function() {}
    };
  }
  
  return new Promise((resolve, reject) => {
    try {
      const script = document.createElement('script');
      script.src = src;
      script.setAttribute('async', 'false'); // 确保脚本按顺序执行
      script.onload = function() {
        console.log('Script loaded successfully:', src);
        resolve();
      };
      script.onerror = function() {
        console.error('Failed to load script:', src);
        // 降级处理：提供基本功能的占位符
        window.echarts = window.echarts || {
          init: function() {
            return {
              setOption: function() {},
              on: function() {},
              off: function() {},
              resize: function() {},
              dispose: function() {}
            };
          }
        };
        reject(new Error('Script loading failed: ' + src));
      };
      document.head.appendChild(script);
    } catch (error) {
      console.error('Error in script loading:', error);
      reject(error);
    }
  });
};

// 兼容性工具函数
const CompatibilityUtils = {
  // 安全地添加事件监听器
  addEventListener: function(element, event, handler, options) {
    if (element.addEventListener) {
      element.addEventListener(event, handler, options || false);
    } else if (element.attachEvent) {
      // IE8及以下版本兼容
      element.attachEvent('on' + event, handler);
    } else {
      element['on' + event] = handler;
    }
  },
  
  // 安全地移除事件监听器
  removeEventListener: function(element, event, handler, options) {
    if (element.removeEventListener) {
      element.removeEventListener(event, handler, options || false);
    } else if (element.detachEvent) {
      // IE8及以下版本兼容
      element.detachEvent('on' + event, handler);
    } else {
      element['on' + event] = null;
    }
  },
  
  // 检测触摸设备
  isTouchDevice: function() {
    return (('ontouchstart' in window) || 
            (navigator.maxTouchPoints > 0) || 
            (navigator.msMaxTouchPoints > 0));
  }
};

// 创建组件
const Home = {
    template: `
        <div class="home-container">
            <div class="hero-section">
                <h1 class="hero-title">景中戏局</h1>
                <p class="hero-subtitle">集"推理+游览+文化"于一体的景区沉浸式剧本体验平台</p>
                <div class="hero-buttons">
                    <router-link to="/scenic" class="btn btn-primary">潇湘胜览</router-link>
                    <router-link to="/scripts" class="btn btn-outline">浏览剧本</router-link>
                    <router-link to="/merchandise" class="btn btn-outline">选购文创</router-link>
                </div>
            </div>
            
            <div class="features-section">
                <div class="feature-card">
                    <h3>潇湘胜览</h3>
                    <p>交互式地图探索湖南省各大景区，查看实时信息与预约情况</p>
                </div>
                <div class="feature-card">
                    <h3>剧本先声</h3>
                    <p>体验与景点深度融合的沉浸式剧本，感受不一样的文化之旅</p>
                </div>
                <div class="feature-card">
                    <h3>文创新绎</h3>
                    <p>选购与景区联名的文创商品，带走专属于你的文化记忆</p>
                </div>
            </div>
        </div>
    `
};

// 潇湘胜览组件 - 交互式地图
const Scenic = {
    data() {
        return {
            mapChart: null,
            selectedAttraction: null,
            attractions: [
                {
                    id: 2,
                    name: '岳阳楼',
                    value: [113.09, 29.38], // 精确经纬度
                    image: 'https://picsum.photos/id/177/800/500', // 楼阁风光图
                    fallbackImage: 'https://picsum.photos/id/164/800/500', // 备用风景图
                    description: '岳阳楼位于湖南省岳阳市岳阳楼区洞庭北路，是江南三大名楼之一。始建于东汉建安二十年，因范仲淹的《岳阳楼记》而闻名于世。',
                    ticketPrice: 30
                },
                {
                    id: 3,
                    name: '岳麓书院',
                    value: [112.94, 28.18], // 精确经纬度
                    image: 'https://picsum.photos/id/437/800/500', // 古建筑庭院图
                    fallbackImage: 'https://picsum.photos/id/276/800/500', // 备用风景图
                    description: '岳麓书院位于湖南省长沙市岳麓区岳麓山脚下，是中国历史上著名的四大书院之一，始建于北宋开宝九年(公元976年)。',
                    ticketPrice: 25
                },
                {
                    id: 4,
                    name: '凤凰古城',
                    value: [109.60, 27.95], // 精确经纬度
                    image: 'https://picsum.photos/id/240/800/500', // 古城风光图
                    fallbackImage: 'https://picsum.photos/id/119/800/500', // 备用风景图
                    description: '凤凰古城位于湖南省湘西土家族苗族自治州凤凰县，始建于明代嘉靖三十五年(1556年)，是中国历史文化名城，被誉为"中国最美丽的小城"。',
                    ticketPrice: 29
                },
                {
                    id: 5,
                    name: '桃花源景区',
                    value: [111.47, 28.83], // 精确经纬度
                    image: 'https://picsum.photos/id/143/800/500', // 桃花田园图
                    fallbackImage: 'https://picsum.photos/id/106/800/500', // 备用风景图
                    description: '桃花源景区位于湖南省常德市桃源县，是国家AAAAA级旅游景区，以陶渊明《桃花源记》而闻名，被誉为"人间仙境"。',
                    ticketPrice: 27
                }
            ],
            showBookingForm: false,
            bookingInfo: {
                attractionName: '',
                ticketType: '',
                quantity: 1,
                date: ''
            }
        };
    },
    mounted() {
        // 使用兼容性方法加载ECharts并初始化地图
        this.loadECharts().then(() => {
            this.$nextTick(() => {
                this.initMap();
                this.handleResize();
            });
        }).catch(error => {
            console.error('Failed to initialize map:', error);
            // 提供降级方案
            this.renderFallback();
        });
    },
    beforeUnmount() {
        if (this.mapChart) {
            this.mapChart.dispose();
        }
        window.removeEventListener('resize', this.handleResize);
    },
    methods: {
        // 加载ECharts
        loadECharts() {
            // 检查ECharts是否已经加载
            if (window.echarts) {
                return Promise.resolve();
            }
            
            // 使用已定义的loadScript函数加载ECharts
            return loadScript('https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js');
        },
        
        // 初始化地图
        initMap() {
            try {
                // 初始化ECharts实例
                this.mapChart = echarts.init(document.getElementById('hunanMap'));
                
                // 设置地图配置（使用背景图片而不是GeoJSON）
                const option = {
                    backgroundColor: 'transparent',
                    tooltip: {
                        trigger: 'item',
                        show: false, // 禁用默认tooltip
                    },
                    // 添加背景图片
                    graphic: [{
                        type: 'image',
                        z: -10,
                        style: {
                            image: '../湖南景点分布.png',
                            width: '100%',
                            height: '100%'
                        },
                        left: 'center',
                        top: 'center'
                    }],
                    xAxis: {
                        show: false,
                        type: 'value',
                        min: 108,
                        max: 114
                    },
                    yAxis: {
                        show: false,
                        type: 'value',
                        min: 24,
                        max: 30
                    },
                    grid: {
                        left: 0,
                        right: 0,
                        top: 0,
                        bottom: 0
                    },
                    series: [
                        {
                            type: 'scatter',
                            coordinateSystem: 'cartesian2d', // 使用笛卡尔坐标系
                            data: this.attractions.map(item => ({
                                name: item.name,
                                value: item.value,
                                itemStyle: {
                                    color: '#9D2933', // 红色景点标记
                                    borderColor: '#FFFFFF',
                                    borderWidth: 2
                                }
                            })),
                            symbolSize: 12,
                            emphasis: {
                                symbolSize: 16,
                                itemStyle: {
                                    shadowBlur: 10,
                                    shadowColor: 'rgba(0, 0, 0, 0.3)'
                                }
                            }
                        }
                    ]
                };
                
                // 设置配置项
                this.mapChart.setOption(option);
                
                // 添加点击事件处理
                this.mapChart.on('click', this.handleMapClick);
                
                // 窗口大小变化时，重新调整图表大小
                window.addEventListener('resize', this.handleResize);
            } catch (error) {
                console.error('地图初始化失败:', error);
                // 显示错误信息
                document.getElementById('hunanMap').innerHTML = '<div style="text-align: center; padding: 50px; color: #9D2933;">地图初始化失败</div>';
            }
        },
        
        // 处理地图点击事件
        handleMapClick(params) {
            // 查找被点击的景点
            const clickedAttraction = this.attractions.find(attr => attr.name === params.name);
            if (clickedAttraction) {
                this.selectedAttraction = clickedAttraction;
            }
        },
        
        // 关闭景点详情
        closeAttractionDetail() {
            this.selectedAttraction = null;
        },
        
        // 显示预约表单
        showBookingForm() {
            alert(`预约购票：${this.selectedAttraction.name}\n在实际应用中，这里会打开预约表单弹窗`);
        },
        
        // 设置备用图片
        setFallbackImage(event) {
            const imageElement = event.target;
            const attractionId = parseInt(imageElement.getAttribute('alt').match(/(\d+)/)[0]);
            const attraction = this.attractions.find(attr => attr.id === attractionId);
            if (attraction && attraction.fallbackImage) {
                imageElement.src = attraction.fallbackImage;
            }
        },
        
        // 处理窗口大小变化
        handleResize() {
            if (this.mapChart) {
                this.mapChart.resize();
            }
        },
        
        // 渲染降级方案
        renderFallback() {
            const mapContainer = document.getElementById('hunanMap');
            if (mapContainer) {
                mapContainer.innerHTML = `
                    <div class="map-fallback">
                        <h3>地图加载失败</h3>
                        <p>请刷新页面重试，或直接浏览下方景区列表</p>
                    </div>
                `;
            }
        },
        
        // 处理图片错误
        handleImageError(e) {
            e.target.src = 'https://img95.699pic.com/xsj/1h/0x/83.jpg!/fh/300';
        }
    },
    template: `
        <div class="scenic-container">
            <h2 class="section-title">潇湘胜览</h2>
            
            <div class="map-container">
                <div id="hunanMap"></div>
            </div>
            
            <!-- 景点详情弹窗 -->
            <div v-if="selectedAttraction" class="overlay" @click="closeAttractionDetail"></div>
            <div v-if="selectedAttraction" class="attraction-detail">
                <h3 class="detail-title">{{ selectedAttraction.name }}</h3>
                <div class="detail-content">
                    <div class="detail-image">
                        <img :src="selectedAttraction.image" :alt="selectedAttraction.name" @error="setFallbackImage">
                    </div>
                    <div class="detail-info">
                        <p class="detail-description">{{ selectedAttraction.description }}</p>
                        <div class="detail-price">
                            <span class="price-label">门票价格：</span>
                            <span class="price-value">¥{{ selectedAttraction.ticketPrice }}</span>
                        </div>
                        <div class="modal-actions">
                            <button class="btn-primary" @click="showBookingForm">预约购票</button>
                            <button class="btn-secondary" @click="closeAttractionDetail">关闭</button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- SVG地图显示区域 -->
            <div class="map-section">
                <div class="svg-map-container" id="map-container-wrapper">
                    <!-- 湖南省区域地图 - SVG嵌入 -->
                    <svg id="hunan-map-container" width="100%" height="600" viewBox="0 0 1000 800" xmlns="http://www.w3.org/2000/svg">
                      <!-- 背景 -->
                      <rect width="100%" height="100%" fill="#ffffff"/>
                      
                      <!-- 地图容器 -->
                      <g id="map-container">
                        <!-- 样式定义 -->
                        <style>
                          .province-shape { 
                            fill: #e8f5e9; 
                            stroke: #2e7d32; 
                            stroke-width: 2; 
                            stroke-linejoin: round;
                          }
                          .water { 
                            fill: #e3f2fd; 
                            stroke: #1565c0; 
                            stroke-width: 1.5; 
                          }
                          .river { 
                            fill: none; 
                            stroke: #2196f3; 
                            stroke-width: 2; 
                            stroke-linecap: round;
                          }
                          .city-label { 
                            font-family: 'Microsoft YaHei', sans-serif; 
                            font-size: 14px; 
                            fill: #333333; 
                            font-weight: 500;
                            pointer-events: none; 
                          }
                          .province-name { 
                            font-family: 'Microsoft YaHei', sans-serif; 
                            font-size: 36px; 
                            font-weight: bold; 
                            fill: #2e7d32; 
                            text-anchor: middle; 
                            pointer-events: none; 
                          }
                          .scenic-spot { 
                            cursor: pointer; 
                            transition: all 0.3s ease;
                          }
                          .scenic-spot:hover .scenic-spot-marker {
                            fill: #d32f2f;
                            transform: scale(1.2);
                          }
                          .scenic-spot-marker { 
                            fill: #f44336; 
                            stroke: #ffffff; 
                            stroke-width: 3; 
                            transition: all 0.2s ease;
                          }
                          .spot-label { 
                            font-family: 'Microsoft YaHei', sans-serif; 
                            font-size: 16px; 
                            font-weight: bold; 
                            fill: #333333; 
                            pointer-events: none; 
                          }
                        </style>
                        
                        <!-- 湖南省轮廓 -->
                        <path class="province-shape" d="M250,180 L300,150 L400,140 L450,160 L490,190 L520,210 L550,230 L580,240 L620,220 L660,180 L700,190 L730,220 L750,260 L780,300 L790,330 L760,360 L740,390 L730,420 L700,440 L670,430 L640,410 L610,380 L590,360 L570,340 L550,360 L540,400 L520,420 L490,440 L460,460 L420,450 L380,430 L340,400 L320,370 L290,340 L260,310 L230,280 L220,250 L240,200 Z"/>
                        
                        <!-- 洞庭湖水域 -->
                        <path class="water" d="M670,210 L690,240 L710,270 L730,290 L720,310 L690,320 L660,310 L640,290 L630,270 L650,230 Z"/>
                        
                        <!-- 主要河流 -->
                        <path class="river" d="M320,270 C380,290 440,300 480,290 C520,280 560,300 590,320 C630,340 670,360 700,370 C730,390 760,410 780,420"/>
                        <path class="river" d="M470,360 C510,380 550,400 580,420 C620,440 660,460 690,480"/>
                        <path class="river" d="M290,310 C340,340 390,360 430,380 C470,400 510,420 540,440"/>
                        
                        <!-- 省名 -->
                        <text x="500" y="400" class="province-name">湖南省</text>
                        
                        <!-- 主要城市标签 -->
                        <text x="350" y="220" class="city-label">张家界</text>
                        <text x="290" y="280" class="city-label">吉首</text>
                        <text x="380" y="390" class="city-label">怀化</text>
                        <text x="480" y="340" class="city-label">常德</text>
                        <text x="560" y="400" class="city-label">益阳</text>
                        <text x="660" y="370" class="city-label">长沙</text>
                        <text x="710" y="460" class="city-label">株洲</text>
                        <text x="800" y="250" class="city-label">岳阳</text>
                        <text x="580" y="480" class="city-label">娄底</text>
                        <text x="530" y="520" class="city-label">邵阳</text>
                        <text x="650" y="530" class="city-label">衡阳</text>
                        <text x="780" y="610" class="city-label">郴州</text>
                        <text x="650" y="650" class="city-label">永州</text>
                        
                        <!-- 景点标识 - 五个主要景点 -->
                        <!-- 岳阳楼 - 岳阳 -->
                        <g class="scenic-spot" id="spot-yueyanglou" @click="viewAttractionDetails(attractions[1])">
                          <circle cx="800" cy="240" r="12" class="scenic-spot-marker"/>
                          <text x="825" y="244" class="spot-label">岳阳楼</text>
                        </g>
                        
                        <!-- 橘子洲 - 长沙 -->
                        <g class="scenic-spot" id="spot-juzizhou" @click="viewAttractionDetails(attractions[0])">
                          <circle cx="670" cy="360" r="12" class="scenic-spot-marker"/>
                          <text x="695" y="364" class="spot-label">橘子洲</text>
                        </g>
                        
                        <!-- 岳麓书院 - 长沙 -->
                        <g class="scenic-spot" id="spot-yuelushuyuan" @click="viewAttractionDetails(attractions[2])">
                          <circle cx="650" cy="380" r="12" class="scenic-spot-marker"/>
                          <text x="675" y="384" class="spot-label">岳麓书院</text>
                        </g>
                        
                        <!-- 凤凰古城 - 湘西 -->
                        <g class="scenic-spot" id="spot-fenghuang" @click="viewAttractionDetails(attractions[3])">
                          <circle cx="260" cy="270" r="12" class="scenic-spot-marker"/>
                          <text x="285" y="274" class="spot-label">凤凰古城</text>
                        </g>
                        
                        <!-- 桃花源景区 - 常德 -->
                        <g class="scenic-spot" id="spot-taohuayuan" @click="viewAttractionDetails(attractions[7])">
                          <circle cx="490" cy="330" r="12" class="scenic-spot-marker"/>
                          <text x="515" y="334" class="spot-label">桃花源</text>
                        </g>
                      </g>
                    </svg>
                </div>
            </div>
            
            <!-- 景区列表 -->
            <div class="attractions-section">
                <h3>热门景区</h3>
                <div class="attractions-grid">
                    <div 
                        v-for="attraction in attractions" 
                        :key="attraction.id" 
                        class="attraction-card card"
                        @click="viewAttractionDetails(attraction)"
                    >
                        <img 
                            :src="attraction.image" 
                            :alt="attraction.name" 
                            class="attraction-image"
                            @error="handleImageError"
                        >
                        <div class="attraction-info">
                            <h4 class="attraction-name">{{ attraction.name }}</h4>
                            <p class="attraction-preview">{{ attraction.description.substring(0, 80) }}...</p>
                            <div class="attraction-price">
                                门票: <span class="price">¥{{ attraction.ticketPrice }}</span>起
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 景区详情弹窗 -->
            <div v-if="selectedAttraction" class="attraction-detail-modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>{{ selectedAttraction.name }}</h3>
                        <button class="close-btn" @click="closeDetails">×</button>
                    </div>
                    <div class="modal-body">
                        <img 
                            :src="selectedAttraction.image" 
                            :alt="selectedAttraction.name" 
                            class="detail-image"
                            @error="handleImageError"
                        >
                        <p class="detail-description">{{ selectedAttraction.description }}</p>
                        <div class="ticket-options">
                            <h4>门票信息</h4>
                            <div v-for="(ticket, index) in selectedAttraction.tickets" :key="index" class="ticket-item">
                                <span class="ticket-type">{{ ticket.type }}</span>
                                <span class="ticket-price">¥{{ ticket.price }}</span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" @click="openBookingForm(selectedAttraction)">立即预约</button>
                        <button class="btn btn-secondary" @click="closeDetails">关闭</button>
                    </div>
                </div>
            </div>
            
            <!-- 预约表单弹窗 -->
            <!-- 原有的预约表单可以保留，但我们使用了新的交互方式 -->
            <div v-if="false" class="booking-modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>预约门票 - {{ bookingInfo.attractionName }}</h3>
                        <button class="close-btn" @click="closeBookingForm">×</button>
                    </div>
                    <div class="modal-body">
                        <form @submit.prevent="submitBooking" class="booking-form">
                            <div class="form-group">
                                <label class="form-label">票型选择</label>
                                <select v-model="bookingInfo.ticketType" class="form-input">
                                    <option 
                                        v-for="(ticket, index) in attractions.find(a => a.name === bookingInfo.attractionName)?.tickets || []" 
                                        :key="index" 
                                        :value="ticket.type"
                                    >
                                        {{ ticket.type }}
                                    </option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">数量</label>
                                <input 
                                    type="number" 
                                    v-model.number="bookingInfo.quantity" 
                                    min="1" 
                                    class="form-input"
                                >
                            </div>
                            <div class="form-group">
                                <label class="form-label">预约日期</label>
                                <input 
                                    type="date" 
                                    v-model="bookingInfo.date" 
                                    class="form-input" 
                                    required
                                >
                            </div>
                            <div class="modal-footer">
                                <button type="submit" class="btn btn-primary">确认预约</button>
                                <button type="button" class="btn btn-secondary" @click="closeBookingForm">取消</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `
};


// 剧本先声组件
const Scripts = {
    data() {
        return {
            scripts: [
                {
                    id: 1,
                    title: '橘子洲的秘密',
                    scenicSpot: '橘子洲',
                    image: 'https://img95.699pic.com/xsj/1r/7c/yh.jpg!/fh/300',
                    summary: '1925年的长沙，毛泽东在橘子洲写下《沁园春·长沙》。然而，在这首词的背后，隐藏着一个关于革命同志的秘密任务。玩家将扮演当时的进步青年，解开历史迷雾。',
                    tags: ['历史', '革命', '推理']
                },
                {
                    id: 2,
                    title: '岳阳楼谜案',
                    scenicSpot: '岳阳楼',
                    image: 'https://img95.699pic.com/xsj/1c/6z/98.jpg!/fh/300',
                    summary: '北宋年间，范仲淹被贬岳阳，写下千古名篇《岳阳楼记》。然而，在他上任期间，岳阳楼附近发生了一系列离奇事件。玩家将扮演范仲淹的幕僚，解开这些谜题。',
                    tags: ['古代', '悬疑', '诗词']
                },
                {
                    id: 3,
                    title: '岳麓书院的藏本',
                    scenicSpot: '岳麓书院',
                    image: 'https://img95.699pic.com/xsj/1d/xv/v1.jpg!/fh/300',
                    summary: '抗战时期，岳麓书院的一批珍贵古籍面临被日军掠夺的危险。玩家将扮演书院的师生和爱国人士，展开一场保护文化遗产的行动。',
                    tags: ['战争', '文化', '冒险']
                },
                {
                    id: 4,
                    title: '凤凰古城的传说',
                    scenicSpot: '凤凰古城',
                    image: 'https://img95.699pic.com/xsj/1v/5c/lg.jpg!/fh/300',
                    summary: '湘西凤凰古城，流传着关于苗家女阿雅的神秘传说。每到月圆之夜，总有奇怪的事情发生。玩家将扮演外来的探险家，揭开这个千年古镇的秘密。',
                    tags: ['传说', '民俗', '神秘']
                },
                {
                    id: 5,
                    title: '桃花源记',
                    scenicSpot: '桃花源景区',
                    image: 'https://img95.699pic.com/xsj/13/24/1o.jpg!/fh/300',
                    summary: '晋代渔人误入桃花源，发现了与世隔绝的理想世界。然而，这个世界并非表面看起来那么简单。玩家将扮演现代的考古学家，穿越时空，探寻桃花源的真相。',
                    tags: ['穿越', '奇幻', '哲学']
                },
                {
                    id: 6,
                    title: '女书密码',
                    scenicSpot: '女书园',
                    image: 'https://img95.699pic.com/xsj/1i/1o/u7.jpg!/fh/300',
                    summary: '湖南江永女书是世界上唯一的女性专用文字。在女书园的一次文物修复中，发现了一卷神秘的女书手稿，其中隐藏着一段被历史尘封的女性抗争故事。玩家将扮演研究女书的学者，通过破解女书密码，还原这段鲜为人知的历史。',
                    tags: ['女性文化', '密码破译', '历史揭秘']
                }
            ],
            selectedAttraction: null,
            showBookingForm: false,
            bookingInfo: {
                name: '',
                phone: '',
                date: '',
                tickets: 1
            }
        };
    },
    methods: {
        handleImageError(event, script) {
                // 当图片加载失败时，可以在这里添加处理逻辑
                console.log(`无法加载剧本图片: ${script.image}`);
                // 可以设置一个默认的占位图片
                event.target.src = 'https://img95.699pic.com/xsj/1h/0x/83.jpg!/fh/300';
            }
    },
    template: `
        <div class="scripts-container">
            <h2 class="section-title">剧本先声</h2>
            <div class="scripts-grid">
                <div v-for="script in scripts" :key="script.id" class="script-card card">
                    <div class="script-image">
                            <img 
                                :src="script.image" 
                                :alt="script.title"
                                @error="handleImageError($event, script)"
                                class="script-img"
                            >
                        </div>
                    <div class="script-info">
                        <h3 class="script-title">{{ script.title }}</h3>
                        <p class="script-scenic">{{ script.scenicSpot }}</p>
                        <p class="script-summary">{{ script.summary }}</p>
                        <div class="script-tags">
                            <span v-for="(tag, index) in script.tags" :key="index" class="tag">{{ tag }}</span>
                        </div>
                        <button class="btn btn-primary">了解更多</button>
                    </div>
                </div>
            </div>
        </div>
    `
};

// 文创新绎组件
const Merchandise = {
    data() {
        return {
            products: [
                {
                    id: 1,
                    name: '橘子洲纪念书签套装',
                    image: 'https://img95.699pic.com/xsj/ez/y2/yd.jpg!/fh/300',
                    price: 48,
                    description: '精美的书签套装，上面印有橘子洲的风景和毛泽东诗词《沁园春·长沙》',
                    scenicSpot: '橘子洲'
                },
                {
                    id: 2,
                    name: '岳阳楼记手卷',
                    image: 'https://img95.699pic.com/xsj/1i/1o/u7.jpg!/fh/300',
                    price: 198,
                    description: '仿宋版《岳阳楼记》手卷，采用传统宣纸印制，配以精美礼盒包装',
                    scenicSpot: '岳阳楼'
                },
                {
                    id: 3,
                    name: '岳麓书院笔记本',
                    image: 'https://img95.699pic.com/xsj/1m/m8/1c.jpg!/fh/300',
                    price: 68,
                    description: '以岳麓书院建筑为灵感设计的笔记本，内页印有书院历史文化知识',
                    scenicSpot: '岳麓书院'
                },
                {
                    id: 4,
                    name: '凤凰古城苗银吊坠',
                    image: 'https://img95.699pic.com/xsj/13/4f/nl.jpg!/fh/300',
                    price: 298,
                    description: '由凤凰古城当地苗族工匠手工打造的银饰吊坠，设计精美，富有民族特色',
                    scenicSpot: '凤凰古城'
                },
                {
                    id: 5,
                    name: '桃花源主题茶叶礼盒',
                    image: 'https://img95.699pic.com/xsj/1h/0x/83.jpg!/fh/300',
                    price: 258,
                    description: '精选湖南本地优质茶叶，配以桃花源主题包装，是送礼佳品',
                    scenicSpot: '桃花源景区'
                },
                {
                    id: 6,
                    name: '女书文化丝巾',
                    image: 'https://img95.699pic.com/xsj/1o/vz/2r.jpg!/fh/300',
                    price: 128,
                    description: '精选100%桑蚕丝制作，印有精美的女书文字和图案，既展现了女书独特的艺术魅力，又融合了现代时尚元素。女书文字内容为"姐妹情谊"，表达女性之间深厚的情感连接。',
                    scenicSpot: '女书园'
                }
            ]
        };
    },
    methods: {
        handleImageError(event, product) {
                // 当图片加载失败时，可以在这里添加处理逻辑
                console.log(`无法加载商品图片: ${product.image}`);
                // 可以设置一个默认的占位图片
                event.target.src = 'https://img95.699pic.com/xsj/1h/0x/83.jpg!/fh/300';
            }
    },
    template: `
        <div class="merchandise-container">
            <h2 class="section-title">文创新绎</h2>
            <div class="products-grid">
                <div v-for="product in products" :key="product.id" class="product-card card">
                    <div class="product-image">
                            <img 
                                :src="product.image" 
                                :alt="product.name"
                                @error="handleImageError($event, product)"
                                class="product-img"
                            >
                        </div>
                    <div class="product-info">
                        <h3 class="product-name">{{ product.name }}</h3>
                        <p class="product-scenic">{{ product.scenicSpot }}</p>
                        <p class="product-description">{{ product.description }}</p>
                        <p class="product-price">¥{{ product.price }}</p>
                        <button class="btn btn-primary">加入购物车</button>
                    </div>
                </div>
            </div>
        </div>
    `
};

// 个人中心组件
const Profile = {
    data() {
        return {
            isLoggedIn: false,
            user: {
                username: '',
                avatar: ''
            },
            loginForm: {
                username: '',
                password: ''
            },
            bookings: [
                {
                    id: 1,
                    scenicName: '橘子洲',
                    date: '2024-03-15',
                    tickets: 2,
                    status: '已预约'
                },
                {
                    id: 2,
                    scenicName: '岳阳楼',
                    date: '2024-03-20',
                    tickets: 1,
                    status: '已预约'
                }
            ],
            messages: [
                {
                    id: 1,
                    title: '橘子洲预约成功',
                    content: '您的橘子洲景区预约已成功，请在预约日期凭身份证入园。',
                    time: '2024-03-10 14:30',
                    read: false
                },
                {
                    id: 2,
                    title: '新剧本上线通知',
                    content: '《岳麓书院的藏本》剧本已上线，欢迎体验！',
                    time: '2024-03-09 10:00',
                    read: true
                }
            ],
            currentTab: 'bookings',
            showLoginModal: false
        };
    },
    template: `
        <div class="profile-container">
            <h2 class="section-title">个人中心</h2>
            
            <div v-if="!isLoggedIn" class="login-prompt">
                <p>请先登录以查看个人信息</p>
                <button class="btn btn-primary" @click="showLoginModal = true">登录</button>
            </div>
            
            <div v-else class="profile-content">
                <div class="user-info">
                    <img :src="user.avatar || 'assets/images/avatar.svg'" alt="用户头像" class="user-avatar">
                    <h3 class="username">{{ user.username }}</h3>
                </div>
                
                <div class="profile-tabs">
                    <button 
                        class="tab-button" 
                        :class="{ active: currentTab === 'bookings' }"
                        @click="currentTab = 'bookings'"
                    >我的预约</button>
                    <button 
                        class="tab-button" 
                        :class="{ active: currentTab === 'messages' }"
                        @click="currentTab = 'messages'"
                    >消息中心</button>
                    <button 
                        class="tab-button" 
                        :class="{ active: currentTab === 'community' }"
                        @click="currentTab = 'community'"
                    >社区群聊</button>
                </div>
                
                <div class="tab-content">
                    <div v-show="currentTab === 'bookings'" class="bookings-content">
                        <div v-if="bookings.length === 0" class="empty-state">
                            <p>暂无预约记录</p>
                        </div>
                        <div v-else class="bookings-list">
                            <div v-for="booking in bookings" :key="booking.id" class="booking-item card">
                                <div class="booking-info">
                                    <h4>{{ booking.scenicName }}</h4>
                                    <p>预约日期：{{ booking.date }}</p>
                                    <p>门票数量：{{ booking.tickets }}张</p>
                                    <span class="booking-status" :class="booking.status">{{ booking.status }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div v-show="currentTab === 'messages'" class="messages-content">
                        <div v-if="messages.length === 0" class="empty-state">
                            <p>暂无消息</p>
                        </div>
                        <div v-else class="messages-list">
                            <div v-for="message in messages" :key="message.id" class="message-item card" :class="{ unread: !message.read }">
                                <div class="message-header">
                                    <h4>{{ message.title }}</h4>
                                    <span class="message-time">{{ message.time }}</span>
                                </div>
                                <p class="message-content">{{ message.content }}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div v-show="currentTab === 'community'" class="community-content">
                        <div class="chat-room">
                            <h3>景区体验交流群</h3>
                            <div class="chat-messages">
                                <div class="chat-message">
                                    <span class="message-user">小明</span>
                                    <p class="message-text">橘子洲的剧本体验太棒了，强烈推荐！</p>
                                </div>
                                <div class="chat-message">
                                    <span class="message-user">小红</span>
                                    <p class="message-text">我也去了，特别是那个隐藏任务，很有挑战性。</p>
                                </div>
                                <div class="chat-message">
                                    <span class="message-user">老李</span>
                                    <p class="message-text">下周准备去岳阳楼，有人一起吗？</p>
                                </div>
                            </div>
                            <div class="chat-input">
                                <input type="text" placeholder="输入消息..." class="form-input">
                                <button class="btn btn-primary">发送</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 登录弹窗 -->
            <div v-if="showLoginModal" class="login-modal">
                <div class="modal-content">
                    <h3>用户登录</h3>
                    <form @submit.prevent="login">
                        <div class="form-group">
                            <label class="form-label">用户名</label>
                            <input type="text" class="form-input" v-model="loginForm.username" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">密码</label>
                            <input type="password" class="form-input" v-model="loginForm.password" required>
                        </div>
                        <div class="modal-buttons">
                            <button type="submit" class="btn btn-primary">登录</button>
                            <button type="button" class="btn btn-secondary" @click="showLoginModal = false">取消</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `,
    methods: {
        login() {
            // 这里应该有实际的登录逻辑
            this.isLoggedIn = true;
            this.user.username = this.loginForm.username;
            this.showLoginModal = false;
            this.loginForm = { username: '', password: '' };
        }
    }
};

// 创建路由
// InteractiveMap组件已合并到Scenic组件中，统一使用潇湘胜览板块

const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: '/', component: Home },
        { path: '/scenic', component: Scenic },
        { path: '/scripts', component: Scripts },
        { path: '/merchandise', component: Merchandise },
        { path: '/profile', component: Profile }
    ]
});

// 创建应用实例
const app = createApp({
    data() {
        return {
            isMenuOpen: false
        };
    },
    mounted() {
        // 设置Vue实例到DOM以便JS调用
        document.querySelector('#app').setAttribute('data-vue-app', 'true');
        window.__vueApp = this;
    },
    methods: {
        toggleMenu() {
            this.isMenuOpen = !this.isMenuOpen;
        }
    },
    template: `
        <div class="app">
            <!-- 头部导航 -->
            <header class="header">
                <div class="container navbar">
                    <router-link to="/" class="logo-container">
                        <img src="assets/images/jzxj-logo.svg" alt="景中戏局" class="logo-image">
                    </router-link>
                    <ul class="nav-links" :class="{ active: isMenuOpen }">
                          <li><router-link to="/" @click="isMenuOpen = false">首页</router-link></li>
                          <li><router-link to="/scenic" @click="isMenuOpen = false">潇湘胜览</router-link></li>
                          <li><router-link to="/scripts" @click="isMenuOpen = false">剧本先声</router-link></li>
                        <li><router-link to="/merchandise" @click="isMenuOpen = false">文创新绎</router-link></li>
                        <li><router-link to="/profile" @click="isMenuOpen = false">个人中心</router-link></li>
                    </ul>
                    <div class="menu-btn" @click="toggleMenu">
                        ☰
                    </div>
                </div>
            </header>
            
            <!-- 主内容区域 -->
            <main class="main">
                <div class="container">
                    <router-view v-slot="{ Component }">
                        <transition name="fade" mode="out-in">
                            <component :is="Component" />
                        </transition>
                    </router-view>
                </div>
            </main>
            
            <!-- 页脚 -->
            <footer class="footer">
                <div class="container">
                    <div class="footer-content">
                        <div class="footer-section">
                            <div class="footer-logo-container">
                                <img src="assets/images/jzxj-logo.svg" alt="景中戏局" class="footer-logo-image">
                            </div>
                            <p>集"推理+游览+文化"于一体的景区沉浸式剧本体验平台</p>
                        </div>
                        <div class="footer-section">
                <h3>快速链接</h3>
                <ul class="footer-links">
                      <li><router-link to="/scenic">潇湘胜览</router-link></li>
                      <li><router-link to="/scripts">剧本先声</router-link></li>
                    <li><router-link to="/merchandise">文创新绎</router-link></li>
                    <li><router-link to="/profile">个人中心</router-link></li>
                </ul>
            </div>
                        <div class="footer-section">
                            <h3>联系我们</h3>
                            <ul class="footer-links">
                                <li>客服电话：400-123-4567</li>
                                <li>邮箱：contact@jingtand.com</li>
                                <li>地址：湖南省长沙市岳麓区</li>
                            </ul>
                        </div>
                    </div>
                    <div class="footer-bottom">
                        <p>© 2024 景中戏局 - 景区沉浸式剧本体验平台. 版权所有</p>
                    </div>
                </div>
            </footer>
        </div>
    `
});

// 使用路由
app.use(router);

// 添加全局错误处理 - 增强兼容性版本
app.config.errorHandler = (err, instance, info) => {
    try {
        // 避免在某些浏览器中出现undefined错误
        const errorMessage = err ? (err.message || String(err)) : 'Unknown error';
        const componentName = instance ? (instance.$options.name || 'Anonymous Component') : 'Unknown Component';
        
        console.error('Vue Error:', errorMessage);
        console.error('Component:', componentName);
        console.error('Info:', info);
        
        // 提供用户友好的错误提示
        if (typeof window !== 'undefined' && window.confirm) {
            if (window.confirm(`应用遇到错误：${errorMessage}\n是否重新加载页面？`)) {
                location.reload();
            }
        }
    } catch (e) {
        // 防止错误处理器本身出错
        console.error('Error handler failed:', e);
    }
};

// 添加全局警告处理 - 增强兼容性版本
app.config.warnHandler = (msg, instance, trace) => {
    try {
        // 检测是否为开发环境
        const isDev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'development';
        
        if (isDev) {
            // 开发环境：详细的警告信息
            const componentName = instance ? (instance.$options.name || 'Anonymous Component') : 'Unknown Component';
            console.warn('Vue Warning in', componentName + ':', msg);
            if (trace) {
                console.warn('Trace:', trace);
            }
        } else {
            // 生产环境：简化的警告信息
            console.warn('Vue Warning:', msg);
        }
    } catch (e) {
        console.error('Error in warn handler:', e);
    }
};

// 添加性能监测
if (window.performance) {
    const perfObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
            if (entry.duration > 100) { // 记录耗时超过100ms的操作
                console.log(`${entry.name} 耗时: ${entry.duration}ms`);
            }
        });
    });
    perfObserver.observe({ entryTypes: ['measure', 'renderer'] });
}

// 页面加载性能监测
CompatibilityUtils.addEventListener(window, 'load', () => {
    try {
        // 触摸设备检测与样式优化
        if (CompatibilityUtils.isTouchDevice()) {
            document.body.classList.add('touch-device');
        }
        
        // 全局图片加载失败处理
        CompatibilityUtils.addEventListener(document, 'error', function(e) {
            if (e.target.tagName && e.target.tagName.toLowerCase() === 'img') {
                e.target.style.opacity = '0.8';
                e.target.classList.add('image-loading-error');
            }
        }, true);
        
        // 性能监测逻辑
        if (window.performance) {
            const timing = performance.timing;
            const loadTime = timing.loadEventEnd - timing.navigationStart;
            console.log('页面加载时间:', loadTime, 'ms');
            
            // 资源加载性能分析
            performance.getEntriesByType('resource').forEach((resource) => {
                if (resource.duration > 500) {
                    console.log(`资源加载缓慢: ${resource.name}`, resource.duration, 'ms');
                }
            });
        }
    } catch (error) {
        console.error('性能监测代码执行错误:', error);
    }
});

// 导航栏交互增强
// 使用Vue 3的正确方式清理事件监听器
const handleScroll = () => {
    const header = document.querySelector('.header');
    if (header) {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
};

// 在应用挂载时添加事件监听
app.config.globalProperties.$onMounted = () => {
    window.addEventListener('scroll', handleScroll);
};

// 在窗口卸载时清理事件监听
window.addEventListener('beforeunload', () => {
    window.removeEventListener('scroll', handleScroll);
});

// 初始化调用一次
window.addEventListener('scroll', handleScroll);

// 挂载应用
app.mount('#app');

console.log('景中戏局应用初始化完成，所有模块测试优化已加载！');