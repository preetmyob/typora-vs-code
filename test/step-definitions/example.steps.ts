import { defineFeature, loadFeature } from 'jest-cucumber';
import * as path from 'path';

const feature = loadFeature(path.join(__dirname, '../features/example.feature'));

defineFeature(feature, (test) => {
  test('Example scenario', ({ given, when, then }) => {
    let frameworkConfigured = false;
    let testsRan = false;

    given('the testing framework is configured', () => {
      frameworkConfigured = true;
    });

    when('I run the tests', () => {
      testsRan = true;
    });

    then('the tests should execute successfully', () => {
      expect(frameworkConfigured).toBe(true);
      expect(testsRan).toBe(true);
    });
  });
});
