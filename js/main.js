// 初始化所有图表
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    setInterval(updateDateTime, 1000);

    initSalesChart();
    initUsersChart();
    initMapChart();
    initGanttChart();
    updateStats();

    // 模拟实时更新
    setInterval(function() {
        updateSalesChart();
        updateStats();
    }, 5000);
});

// 更新时间显示
function updateDateTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('zh-CN');
    const dateStr = now.toLocaleDateString('zh-CN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    document.getElementById('current-time').textContent = timeStr;
    document.getElementById('current-date').textContent = dateStr;
}

// 销售额趋势图
function initSalesChart() {
    const chart = echarts.init(document.getElementById('chart-sales'));
    const option = {
        tooltip: {
            trigger: 'axis'
        },
        legend: {
            data: ['线上销售额', '线下销售额'],
            textStyle: { color: '#cbd5e1' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '15%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
            axisLine: { lineStyle: { color: '#64748b' } },
            axisLabel: { color: '#94a3b8' }
        },
        yAxis: {
            type: 'value',
            axisLine: { lineStyle: { color: '#64748b' } },
            axisLabel: { color: '#94a3b8' }
        },
        series: [
            {
                name: '线上销售额',
                type: 'line',
                smooth: true,
                data: [120, 200, 150, 300, 250, 400, 380],
                lineStyle: { color: '#60a5fa' },
                itemStyle: { color: '#60a5fa' }
            },
            {
                name: '线下销售额',
                type: 'line',
                smooth: true,
                data: [80, 150, 100, 200, 180, 300, 280],
                lineStyle: { color: '#4ade80' },
                itemStyle: { color: '#4ade80' }
            }
        ]
    };
    chart.setOption(option);
    window.salesChart = chart;
}

// 用户分布饼图
function initUsersChart() {
    const chart = echarts.init(document.getElementById('chart-users'));
    const option = {
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
            orient: 'vertical',
            left: 'left',
            textStyle: { color: '#cbd5e1' }
        },
        series: [
            {
                name: '用户来源',
                type: 'pie',
                radius: '70%',
                data: [
                    { value: 1048, name: '搜索引擎' },
                    { value: 735, name: '直接访问' },
                    { value: 580, name: '社交媒体' },
                    { value: 484, name: '邮件营销' }
                ],
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                },
                itemStyle: {
                    borderRadius: 8,
                    borderColor: '#0f172a',
                    borderWidth: 2
                }
            }
        ]
    };
    chart.setOption(option);
}

// 地图热力图（简化版）
function initMapChart() {
    const chart = echarts.init(document.getElementById('chart-map'));
    const option = {
        tooltip: {
            formatter: '{b}: {c}'
        },
        visualMap: {
            min: 0,
            max: 1000,
            text: ['高', '低'],
            calculable: true,
            inRange: {
                color: ['#1e3a8a', '#60a5fa', '#93c5fd', '#dbeafe']
            },
            textStyle: { color: '#cbd5e1' }
        },
        series: [
            {
                type: 'map',
                map: 'china',
                label: {
                    show: true,
                    color: '#1e293b'
                },
                data: [
                    { name: '北京', value: 1000 },
                    { name: '上海', value: 850 },
                    { name: '广东', value: 900 },
                    { name: '浙江', value: 750 },
                    { name: '江苏', value: 800 }
                ],
                itemStyle: {
                    areaColor: '#334155',
                    borderColor: '#475569'
                }
            }
        ]
    };
    // 注意：实际使用需要加载中国地图JSON，这里使用简化版本
    // 如果需要完整地图，请引入echarts/map/js/china.js
    chart.setOption(option);
}

// 甘特图（进度图）
function initGanttChart() {
    const chart = echarts.init(document.getElementById('chart-gantt'));
    const option = {
        tooltip: {
            formatter: '{b}: {c}%'
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'value',
            max: 100,
            axisLabel: { color: '#94a3b8' }
        },
        yAxis: {
            type: 'category',
            data: ['需求分析', 'UI设计', '前端开发', '后端开发', '测试', '上线'],
            axisLabel: { color: '#94a3b8' }
        },
        series: [
            {
                type: 'bar',
                data: [100, 90, 75, 60, 30, 10],
                label: {
                    show: true,
                    position: 'right',
                    formatter: '{c}%'
                },
                itemStyle: {
                    color: function(params) {
                        const colors = ['#60a5fa', '#4ade80', '#fbbf24', '#f87171', '#a78bfa', '#fb923c'];
                        return colors[params.dataIndex % colors.length];
                    }
                }
            }
        ]
    };
    chart.setOption(option);
}

// 更新销售额图表（模拟实时数据）
function updateSalesChart() {
    if (!window.salesChart) return;
    const option = window.salesChart.getOption();
    const newData1 = option.series[0].data.map(v => Math.max(100, v + Math.random() * 50 - 25));
    const newData2 = option.series[1].data.map(v => Math.max(80, v + Math.random() * 40 - 20));
    option.series[0].data = newData1;
    option.series[1].data = newData2;
    window.salesChart.setOption(option);
}

// 更新统计数据
function updateStats() {
    document.getElementById('stat-total').textContent = 
        Math.floor(1200 + Math.random() * 100).toLocaleString();
    document.getElementById('stat-growth').textContent = 
        '+' + (10 + Math.random() * 5).toFixed(1) + '%';
    document.getElementById('stat-active').textContent = 
        (85 + Math.random() * 8).toFixed(0) + '%';
}
