"""Contract tests on a small isolated demo package, never a fixed content count."""
import contextlib
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import shutil
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('packager', ROOT / 'scripts/package.py')
packager = importlib.util.module_from_spec(spec)
spec.loader.exec_module(packager)

_runtime_files = None


def runtime_files():
    global _runtime_files
    if _runtime_files is None:
        _runtime_files = packager.collect(ROOT)
    return _runtime_files


class CommunityReleasePackagingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for ref in runtime_files():
            target = self.root / ref
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / ref, target)

    def read(self, ref):
        return json.loads((self.root / ref).read_text())

    def write(self, ref, value):
        target = self.root / ref
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(value), encoding='utf-8')

    def unreviewed_copy(self, *, scope=True, publication=True, catalog=True, namespace=True):
        manifest = self.read('puzzles/manifest.json')
        for entry in manifest['puzzles']:
            original = self.root / 'puzzles' / entry['path']
            dto = json.loads(original.read_text())
            entry['id'] = entry['id'].replace('C-', 'X-')
            entry['title'] = 'UNREVIEWED ' + entry['title']
            folder = 'community-s04-c-v1' if namespace else 'renamed'
            entry['path'] = folder + '/' + entry['id'] + '.json'
            dto['puzzle']['id'] = entry['id']
            dto['puzzle']['presentation']['title'] = entry['title']
            if not publication:
                dto['identity'].pop('sourcePublicationId')
            original.unlink()
            self.write('puzzles/' + entry['path'], dto)
        manifest['defaultId'] = manifest['defaultId'].replace('C-', 'X-')
        if not catalog:
            manifest['assetCatalog'] = '../assets/catalog/renamed.json'
            shutil.copyfile(self.root / 'assets/catalog/community-beta.json', self.root / 'assets/catalog/renamed.json')
        self.write('puzzles/manifest.json', manifest)
        if scope:
            # Keep even a self-consistent local inventory: it cannot grant approval.
            inventory = self.read('puzzles/inventory.json')
            inventory['files'] = []
            for ref in ['manifest.json', *[e['path'] for e in manifest['puzzles']]]:
                data = (self.root / 'puzzles' / ref).read_bytes()
                inventory['files'].append({'path': ref, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
            self.write('puzzles/inventory.json', inventory)
        else:
            (self.root / 'puzzles/inventory.json').unlink()

    def rejected(self):
        output = self.root / 'dist/Sams-Gezeitenkarten.zip'
        output.parent.mkdir(exist_ok=True)
        output.write_bytes(b'previous valid release')
        with self.assertRaisesRegex(ValueError, 'Gebundene Beta-Freigabe'):
            packager.package(self.root)
        self.assertEqual(output.read_bytes(), b'previous valid release')
        self.assertFalse(output.with_suffix('.zip.tmp').exists())

    def test_unchanged_external_release_remains_valid(self):
        with contextlib.redirect_stdout(io.StringIO()):
            output = packager.package(self.root)
        with zipfile.ZipFile(output) as archive:
            self.assertEqual(set(archive.namelist()), {packager.deployment_name(n) for n in runtime_files()})
            for ref in runtime_files():
                self.assertEqual(archive.read(packager.deployment_name(ref)), packager.deployment_bytes(ROOT, ref))

    def test_renamed_ids_and_unapproved_titles_cannot_bypass_retained_scope_and_publication(self):
        self.unreviewed_copy()
        self.assertEqual(self.read('puzzles/inventory.json')['scope'], 'community:S04-C-v1')
        manifest = self.read('puzzles/manifest.json')
        self.assertTrue(all(e['id'].startswith('X-') for e in manifest['puzzles']))
        first = self.read('puzzles/' + manifest['puzzles'][0]['path'])
        self.assertEqual(first['identity']['sourcePublicationId'], json.loads((ROOT / 'puzzles/community-s04-c-v1/C-06.json').read_text())['identity']['sourcePublicationId'])
        self.rejected()

    def test_publication_binding_alone_still_requires_approval(self):
        self.unreviewed_copy(scope=False, catalog=False, namespace=False)
        self.rejected()

    def test_scope_binding_alone_still_requires_approval(self):
        self.unreviewed_copy(publication=False, catalog=False, namespace=False)
        self.rejected()

    def test_catalog_binding_alone_still_requires_approval(self):
        self.unreviewed_copy(scope=False, publication=False, namespace=False)
        self.rejected()

    def test_catalog_namespace_alone_still_requires_approval(self):
        self.unreviewed_copy(scope=False, publication=False, catalog=False)
        self.rejected()

    def test_missing_and_contradictory_release_bindings_stay_blocked(self):
        original = self.read('puzzles/inventory.json')
        for scope in [None, 'b2:S01', 'community:unknown']:
            with self.subTest(scope=scope):
                if scope is None:
                    (self.root / 'puzzles/inventory.json').unlink()
                else:
                    self.write('puzzles/inventory.json', {**original, 'scope': scope})
                self.rejected()
                self.write('puzzles/inventory.json', original)
        manifest = self.read('puzzles/manifest.json')
        for entry in manifest['puzzles']:
            ref = 'puzzles/' + entry['path']
            dto = self.read(ref)
            dto['identity']['sourcePublicationId'] = 'pub-' + '0' * 64
            self.write(ref, dto)
        self.rejected()


class PackagingTests(unittest.TestCase):
    def test_private_b2_stock_is_not_packaged(self):
        self.assertFalse(any(ref.startswith(('.dev/', 'docs/', 'scripts/')) for ref in self.files))
        self.assertEqual(json.loads((ROOT / 'puzzles/manifest.json').read_text())['defaultId'], 'C-06')
        for ref in self.files:
            if ref.endswith('.json'):
                text = (ROOT / ref).read_text()
                for private_field in ('effectKey', 'individualExactness', 'gk-b2-run-sha256', 'gk-b2-target-sha256',
                                      'B2-S01-', 'B2-S02-', 'B2-BC-', 'B2-POSITIVE-', 'gk-b2-search-run-sha256', 'presentationAssignment', 'crossTable'):
                    self.assertNotIn(private_field, text, ref)

    def test_complete_release_inventory_and_rules_are_in_runtime(self):
        manifest = json.loads((ROOT / 'puzzles/manifest.json').read_text())
        self.assertEqual(len(manifest['puzzles']), 15)
        self.assertEqual(set(p['id'] for p in manifest['puzzles']), {f'C-{i:02}' for i in range(1,16)})
        for ref in ['puzzles/inventory.json', 'assets/catalog/community-beta.json', 'src/ui/rules.mjs',
                    'assets/rules/title-map.jpg', 'assets/rules/hours.png',
                    'assets/rules/marks.png', 'assets/rules/tools.png', 'assets/rules/route.png']:
            self.assertIn(ref, self.files)
        self.assertNotIn('puzzles/model-demo.json', self.files)
        self.assertNotIn('puzzles/drei-peilungen.json', self.files)

    @classmethod
    def setUpClass(cls):
        cls.files = runtime_files()

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for ref in self.files:
            target = self.root / ref
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / ref, target)
        # Isolated technical fixture preserves the packager's general validation contracts.
        for ref in ['puzzles/model-demo.json', 'assets/catalog/library.json']:
            shutil.copyfile(ROOT / ref, self.root / ref)
        (self.root / 'puzzles/inventory.json').unlink()
        self.write('puzzles/manifest.json', json.loads((ROOT / 'puzzles/demo-manifest.json').read_text()))
        library = self.read('assets/catalog/library.json')
        for ref in [a['image']['path'] for a in library['assets']] + [b['image'] for b in library['backgrounds']]:
            target = self.root / ref
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / ref, target)
        dto = self.read('puzzles/model-demo.json')
        manifest = self.read('puzzles/manifest.json')
        manifest['defaultId'] = 'model-demo'
        manifest['puzzles'] = [p for p in manifest['puzzles'] if p['id'] == 'model-demo']
        self.write('puzzles/manifest.json', manifest)
        used = {p['assetId'] for p in dto['puzzle']['presentation']['assetPlacements']}
        c = self.read('assets/catalog/library.json')
        c['assets'] = [a for a in c['assets'] if a['id'] in used]
        c['backgrounds'] = [b for b in c['backgrounds'] if b['id'] == dto['puzzle']['presentation']['background']]
        c['reviews'] = [r for r in c['reviews'] if r['assetId'] in used and r['backgroundId'] == c['backgrounds'][0]['id']]
        self.write('assets/catalog/library.json', c)

    def read(self, ref):
        return json.loads((self.root / ref).read_text())

    def write(self, ref, data):
        (self.root / ref).write_text(json.dumps(data))

    def change_puzzle(self, mutate):
        d = self.read('puzzles/model-demo.json')
        mutate(d['puzzle'])
        self.write('puzzles/model-demo.json', d)

    def rejected(self, pattern):
        output = self.root / 'dist/Sams-Gezeitenkarten.zip'
        output.parent.mkdir(exist_ok=True)
        output.write_bytes(b'previous valid release')
        with self.assertRaisesRegex(ValueError, pattern):
            packager.package(self.root)
        self.assertEqual(output.read_bytes(), b'previous valid release')
        self.assertFalse(output.with_suffix('.zip.tmp').exists())

    def test_deterministic_runtime_only_archive_and_public_projection(self):
        # Offline catalog reviews and their browser tooling never enter the game.
        for ref in ('.dev/catalog-proof/index.html', '.dev/catalog-proof/review-manifest.json',
                    'dev/catalog-proof.mjs', 'dev/catalog-proof.css',
                    '.dev/b2-s02/manifest.json', '.dev/b2-s02/B2-S02-M000-A1-R00-V01.json',
                    '.dev/b2-bc/manifest.json', '.dev/b2-bc/B2-BC-T01-M017-A4-R00.json',
                    '.dev/b2-positive/manifest.json', '.dev/b2-positive/B2-POSITIVE-01.json',
                    'docs/verification/B2-positive/private/definition.json',
                    'docs/verification/B2-positive/private/diagnosis.jsonl',
                    'scripts/config/b2-playtest-bc.json', 'docs/verification/B2-BC.md',
                    'docs/verification/B2-S02/clue-report.json', 'docs/verification/B2-S02/run/candidates.jsonl',
                    'scripts/config/b2-playtest-s02.json'):
            target = self.root / ref
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text('private review artifact')
        with contextlib.redirect_stdout(io.StringIO()):
            output = packager.package(self.root)
            first = output.read_bytes()
            self.assertEqual(first, packager.package(self.root).read_bytes())
        with zipfile.ZipFile(output) as archive:
            names = archive.namelist()
            self.assertIn('src/ui/game.js', names)
            self.assertFalse(any(n.endswith('.mjs') or n.startswith(('tests/', 'docs/', 'archive/', 'prototypes/', '.dev/', 'dev/')) for n in names))
            self.assertFalse(any(n.endswith('review-manifest.json') for n in names))
            self.assertNotIn('src/assets/legacy.js', names)
            self.assertNotIn('scripts/lib/publication-archive.js', names)
            for entry in self.read('puzzles/manifest.json')['puzzles']:
                dto = json.loads(archive.read('puzzles/' + entry['path']))
                self.assertNotIn('solution', dto['puzzle'])
                self.assertNotIn('metadata', dto['puzzle'])

    def test_all_module_references_are_exported_as_js(self):
        import re
        import posixpath
        with contextlib.redirect_stdout(io.StringIO()):
            output = packager.package(self.root)
        with zipfile.ZipFile(output) as archive:
            names = set(archive.namelist())
            for name in names:
                if not name.endswith('.js'):
                    continue
                text = archive.read(name).decode()
                self.assertNotIn('.mjs', text)
                for ref in re.findall(r"(?:from\s*|import\s*)[\"']([^\"']+)[\"']", text):
                    self.assertIn(posixpath.normpath(posixpath.join(posixpath.dirname(name), ref)), names)

    def test_external_navigation_is_retained_without_becoming_a_runtime_dependency(self):
        page = self.root / 'index.html'
        links = '<a href="https://lanoinc.de">Impressum</a><a HREF="https://example.org/source">Quelle</a>'
        page.write_text(page.read_text() + links)
        with contextlib.redirect_stdout(io.StringIO()):
            output = packager.package(self.root)
        with zipfile.ZipFile(output) as archive:
            self.assertIn(links, archive.read('index.html').decode())
            self.assertFalse(any('https:' in name for name in archive.namelist()))

    def test_external_resources_and_unsafe_navigation_remain_rejected(self):
        page = self.root / 'index.html'
        original = page.read_text()
        for html in ['<script src="https://example.org/app.js"></script>',
                     '<img SRC="https://example.org/image.png">',
                     '<link href="https://example.org/style.css" rel="stylesheet">',
                     '<a href="javascript:alert(1)">invalid</a>']:
            with self.subTest(html=html):
                page.write_text(original + html)
                self.rejected('Nicht eigenständig verpackbare Referenz')
        page.write_text(original)

    def test_missing_puzzle(self):
        (self.root / 'puzzles/model-demo.json').unlink()
        self.rejected('model-demo.json')

    def test_missing_asset(self):
        c = self.read('assets/catalog/library.json')
        (self.root / c['assets'][0]['image']['path']).unlink()
        self.rejected('Laufzeitdatei')

    def test_path_escape(self):
        c = self.read('puzzles/manifest.json')
        c['puzzles'][0]['path'] = '../../secret.json'
        self.write('puzzles/manifest.json', c)
        self.rejected('außerhalb')

    def test_stale_asset_and_background_approval_hashes(self):
        original = self.read('assets/catalog/library.json')
        for field in ['assetSha256', 'backgroundSha256']:
            c = json.loads(json.dumps(original))
            c['reviews'][0][field] = '0'*64
            self.write('assets/catalog/library.json', c)
            self.rejected('Stale visual approval')

    def test_incomplete_approval(self):
        c = self.read('assets/catalog/library.json')
        del c['reviews'][0]['reviewer']
        self.write('assets/catalog/library.json', c)
        self.rejected('Approval requires')

    def test_forbidden_placement_transform(self):
        self.change_puzzle(lambda p: p['presentation']['assetPlacements'][0].update(rotation=60))
        self.rejected('rotation')

    def test_mismatching_object_footprint(self):
        self.change_puzzle(lambda p: p['presentation']['assetPlacements'][0].update(anchor='D4'))
        self.rejected('footprint mismatch')

    def test_passability_is_never_overridden_by_asset(self):
        self.change_puzzle(lambda p: p['logic']['map']['objects'][1].update(passable=True))
        self.rejected('passable conflicts')

    def test_corrupt_image_with_updated_approval_hash(self):
        c = self.read('assets/catalog/library.json')
        a = c['assets'][0]
        broken = b'broken PNG'
        (self.root / a['image']['path']).write_bytes(broken)
        for r in c['reviews']:
            if r['assetId'] == a['id']:
                r['assetSha256'] = hashlib.sha256(broken).hexdigest()
        self.write('assets/catalog/library.json', c)
        self.rejected('cannot identify image')

    def test_alpha_outside_footprint(self):
        from PIL import Image
        c = self.read('assets/catalog/library.json')
        a = next(a for a in c['assets'] if len(a['geometry']['cells']) == 1)
        path = self.root / a['image']['path']
        image = Image.open(path)
        image.putpixel((0, 0), (0, 0, 0, 1))
        image.save(path)
        for r in c['reviews']:
            if r['assetId'] == a['id']:
                r['assetSha256'] = hashlib.sha256(path.read_bytes()).hexdigest()
        self.write('assets/catalog/library.json', c)
        self.rejected('visible pixel outside geometry')

    def test_symlink_components_rejected(self):
        original = self.root / 'assets/library'
        original.rename(self.root / 'assets/library-real')
        original.symlink_to('library-real', target_is_directory=True)
        self.rejected('Symbolische Links')

    def test_solver_is_a_release_gate(self):
        self.change_puzzle(lambda p: p['logic'].update(clues=[]))
        self.change_puzzle(lambda p: p['presentation'].update(clueTexts={}))
        self.rejected('Lösungen')

    def test_private_target_cannot_enter_runtime_dto(self):
        self.change_puzzle(lambda p: p.update(solution=['A5', 'B5', 'C5', 'D5']))
        self.rejected('solution')

    def test_deferred_art_cannot_be_exported(self):
        c = self.read('assets/catalog/library.json')
        c['assets'][0]['production'] = 'deferred'
        self.write('assets/catalog/library.json', c)
        self.rejected('not enabled for production')

    def test_empty_optional_catalog_needs_no_asset_catalog(self):
        self.write('puzzles/manifest.json', {'schemaVersion': 2, 'defaultId': None, 'puzzles': []})
        (self.root / 'assets/catalog/library.json').unlink()
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertTrue(packager.package(self.root).is_file())

    def test_catalog_and_resources_can_use_another_local_location(self):
        c = self.read('puzzles/manifest.json')
        c['assetCatalog'] = '../resources/catalog.json'
        c['resourceBase'] = '../resources/'
        directory = self.root / 'resources'
        directory.mkdir()
        shutil.copyfile(self.root / 'assets/catalog/library.json', directory / 'catalog.json')
        shutil.copytree(self.root / 'assets', directory / 'assets')
        self.write('puzzles/manifest.json', c)
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertTrue(packager.package(self.root).is_file())

    def test_technical_demo_and_b2_contexts_do_not_infer_community_from_ids(self):
        for puzzle_id, scope in [('C-99', 'regular'), ('B2-TECHNICAL-01', 'b2:S01')]:
            with self.subTest(scope=scope):
                manifest = self.read('puzzles/manifest.json')
                manifest['defaultId'] = puzzle_id
                manifest['puzzles'][0]['id'] = puzzle_id
                self.write('puzzles/manifest.json', manifest)
                dto = self.read('puzzles/model-demo.json')
                dto['puzzle']['id'] = puzzle_id
                dto['identity']['sourcePublicationId'] = 'pub-technical'
                self.write('puzzles/model-demo.json', dto)
                self.write('puzzles/inventory.json', {'schemaVersion': 1, 'scope': scope})
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertTrue(packager.package(self.root).is_file())


if __name__ == '__main__':
    unittest.main()
