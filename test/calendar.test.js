'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Pasoonate = require('../dist/Pasoonate').default;
const JalaliCalendar = require('../dist/calendar/JalaliCalendar').default;
const ShiaCalendar = require('../dist/calendar/ShiaCalendar').default;

// Offset 1 because the package treats 0 as "use the local timezone".
const make = () => Pasoonate.make(1600000000, 1);
const pattern = 'yyyy/MM/dd';

const yearBoundaries = [
	['1210/01/01', '1831/03/21'],
	['1309/12/30', '1931/03/21'],
	['1310/01/01', '1931/03/22'],
	['1342/01/01', '1963/03/21'],
	['1342/03/15', '1963/06/05'],
	['1342/12/30', '1964/03/20'],
	['1343/01/01', '1964/03/21'],
	['1375/12/30', '1997/03/20'],
	['1376/01/01', '1997/03/21'],
	['1376/12/29', '1998/03/20'],
	['1377/01/01', '1998/03/21'],
	['1403/12/30', '2025/03/20'],
	['1404/01/01', '2025/03/21'],
	['1408/01/01', '2029/03/20'],
	['1408/12/30', '2030/03/20'],
	['1409/01/01', '2030/03/21'],
	['1409/07/01', '2030/09/23'],
	['1409/12/29', '2031/03/20'],
	['1410/01/01', '2031/03/21'],
	['1441/12/30', '2063/03/20'],
	['1442/01/01', '2063/03/21'],
];

for (const [jalali, gregorian] of yearBoundaries) {
	test(`${jalali} is ${gregorian}`, () => {
		assert.equal(make().gregorian().parse(pattern, gregorian).jalali().format(pattern), jalali);
		assert.equal(make().jalali().parse(pattern, jalali).gregorian().format(pattern), gregorian);
	});
}

test('every day follows the previous one', () => {
	const calendar = new JalaliCalendar();
	let julianDay = calendar.dateToJulianDay(1100, 1, 1, 12, 0, 0);

	for (let year = 1100; year < 1600; year++) {
		for (let month = 1; month <= 12; month++) {
			for (let day = 1; day <= calendar.daysInMonth(year, month); day++, julianDay++) {
				const date = calendar.julianDayToDate(julianDay);

				assert.deepEqual([date.year, date.month, date.day], [year, month, day]);
				assert.equal(calendar.dateToJulianDay(year, month, day, 12, 0, 0), julianDay);
			}
		}
	}
});

test('leap years', () => {
	for (const year of [1309, 1342, 1375, 1399, 1403, 1408, 1412]) {
		assert.equal(make().jalali().setDate(year, 1, 1).isLeapYear(), true);
	}

	for (const year of [1308, 1341, 1376, 1400, 1404, 1409]) {
		assert.equal(make().jalali().setDate(year, 1, 1).isLeapYear(), false);
	}
});

test('month arithmetic keeps the day inside the month', () => {
	assert.equal(make().jalali().setDate(1399, 1, 31).addMonth(11).format(pattern), '1399/12/30');
	assert.equal(make().jalali().setDate(1408, 12, 30).addYear(1).format(pattern), '1409/12/29');
	assert.equal(make().jalali().setDate(1405, 7, 30).subMonth(7).format(pattern), '1404/12/29');
});

test('month lengths of shia year 1448', () => {
	const calendar = new ShiaCalendar();
	const lengths = Array.from({ length: 12 }, (_, index) => calendar.daysInMonth(1448, index + 1));

	assert.deepEqual(lengths, [30, 29, 30, 29, 30, 30, 30, 29, 30, 29, 30, 29]);
});

test('every shia day follows the previous one', () => {
	const calendar = new ShiaCalendar();
	let julianDay = calendar.dateToJulianDay(1300, 1, 1, 12, 0, 0);

	for (let year = 1300; year < 1600; year++) {
		for (let month = 1; month <= 12; month++) {
			for (let day = 1; day <= calendar.daysInMonth(year, month); day++, julianDay++) {
				const date = calendar.julianDayToDate(julianDay);

				assert.deepEqual([date.year, date.month, date.day], [year, month, day]);
				assert.equal(calendar.dateToJulianDay(year, month, day, 12, 0, 0), julianDay);
			}
		}
	}

	assert.equal(calendar.dateToJulianDay(1600, 1, 1, 12, 0, 0), julianDay);
});

for (const [jalali, shia] of [
	['1294/01/10', '1333/05/15'],
	['1398/01/20', '1440/08/03'],
	['1398/02/17', '1440/09/01'],
	['1398/03/15', '1440/10/01'],
	['1401/01/14', '1443/09/01'],
	['1401/02/13', '1443/10/01'],
	['1401/04/19', '1443/12/10'],
	['1406/01/19', '1448/11/01'],
	['1406/02/18', '1448/12/01'],
	['1450/01/01', '1494/02/19'],
]) {
	test(`${jalali} is shia ${shia}`, () => {
		assert.equal(make().jalali().parse(pattern, jalali).shia().format(pattern), shia);
		assert.equal(make().shia().parse(pattern, shia).jalali().format(pattern), jalali);
	});
}
