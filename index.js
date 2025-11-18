const path = require('path')
const async = require('async')
const newman = require('newman')
const fs = require('fs');

// コマンドライン引数から key=value 形式のパラメータを取得
const cliParams = {};
process.argv.slice(2).forEach(arg => {
    const [key, value] = arg.split('=');
    if (key && value !== undefined) cliParams[key] = value;
});

// テストデータを読み込む
const testData = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'resources/test_data.json'), 'utf8')
);

// 並列実行用の関数を生成
const commands = testData.map((data, idx) => function (done) {
    // testDataの各プロパティを環境変数に変換
    const tempEnv = Object.keys(data).map(key => ({
        key: key,
        value: data[key],
        enabled: true
    }));

    // コマンドライン引数で渡された値も環境変数に追加
    Object.keys(cliParams).forEach(key => {
        tempEnv.push({
            key: key,
            value: cliParams[key],
            enabled: true
        });
    });

    // 一時環境ファイルを作成
    const tempEnvPath = path.join(__dirname, `resources/temp_env_${idx}.json`);
    fs.writeFileSync(tempEnvPath, JSON.stringify(tempEnv, null, 2));

    // Newman実行用のパラメータを設定
    const parametersForTestRun = {
        collection: path.join(__dirname, 'resources/postman_collection.json'),
        environment: tempEnvPath,
        reporters: 'cli'
    };

    // Newmanを実行
    newman.run(parametersForTestRun, function (err, summary) {
        fs.unlinkSync(tempEnvPath); // 実行後に一時ファイル削除
        done(err, summary);
    });
});

// 並列実行
async.parallel(
    commands,
    (err, results) => {
        err && console.error(err);

        results.forEach(function (result) {
            var failures = result.run.failures;
            console.info(failures.length ? JSON.stringify(failures.failures, null, 2) :
                `${result.collection.name} ran successfully.`);
        });
    });
