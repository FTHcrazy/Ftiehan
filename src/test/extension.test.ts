import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
// import * as myExtension from '../../extension';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('Sample test', () => {
		assert.strictEqual(-1, [1, 2, 3].indexOf(5));
		assert.strictEqual(-1, [1, 2, 3].indexOf(0));
	});

	test('detects chapter titles using Chinese numerals including 两', () => {
		assert.ok(/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('第一百九十九章扫尾'));
		assert.ok(/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('第两百章撤离'));
		assert.ok(/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('第两百零一章接头'));
		assert.ok(/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('第貳百章撤离'));
		assert.ok(/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('第參百章撤离'));
		assert.ok(/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('第 200 章'));
		assert.ok(/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('Chapter 10'));
		assert.ok(!/^(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/
			.test('简介'));
	});
});
